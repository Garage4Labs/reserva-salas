// O hook também tem teste: se alguém "afrouxar" o script, o CI avisa.
// As chaves falsas são montadas em tempo de execução para este arquivo não parecer um segredo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const rodar = (entrada) => spawnSync(process.execPath, ['scripts/bloqueia-segredo.js'], { input: JSON.stringify(entrada), encoding: 'utf8' });
const chaveFalsa = 'sk-' + 'ant-' + 'x'.repeat(40);

test('hook bloqueia conteúdo com chave', () => {
  const r = rodar({ tool_name: 'Write', tool_input: { file_path: 'src/config.js', content: `const k = "${chaveFalsa}";` } });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Bloqueado/);
});

test('hook bloqueia escrever no .env', () => {
  const r = rodar({ tool_name: 'Write', tool_input: { file_path: '/repo/.env', content: 'PORT=3000' } });
  assert.equal(r.status, 2);
});

test('hook deixa passar código normal e o .env.exemplo', () => {
  assert.equal(rodar({ tool_name: 'Edit', tool_input: { file_path: 'src/app.js', new_string: 'const porta = 3000;' } }).status, 0);
  assert.equal(rodar({ tool_name: 'Write', tool_input: { file_path: '.env.exemplo', content: 'ANTHROPIC_API_KEY=' } }).status, 0);
});


// Revisão de cobertura (18/12/2026): os outros padrões e modos do script.
// Segredos falsos montados em tempo de execução, como acima.
test('hook bloqueia os outros padrões de segredo conhecidos', () => {
  const falsos = [
    'AKIA' + 'A1'.repeat(8),
    'ghp_' + 'a'.repeat(36),
    'AIza' + 'a'.repeat(35),
    '-----BEGIN ' + 'PRIVATE KEY-----',
    'sk-' + 'proj-' + 'a'.repeat(32),
  ];
  for (const falso of falsos) {
    const r = rodar({ tool_name: 'Write', tool_input: { file_path: 'src/config.js', content: `const k = "${falso}";` } });
    assert.equal(r.status, 2, falso.slice(0, 8));
    assert.match(r.stderr, /Bloqueado/);
  }
});

test('hook bloqueia arquivo sensível mesmo sem segredo no conteúdo', () => {
  for (const caminho of ['/repo/.env.local', '/repo/cert.pem', '/home/x/.ssh/id_rsa', '/home/x/.ssh/id_ed25519']) {
    const r = rodar({ tool_name: 'Write', tool_input: { file_path: caminho, content: 'conteudo qualquer' } });
    assert.equal(r.status, 2, caminho);
  }
});

test('hook enxerga segredo dentro de edits de um MultiEdit', () => {
  const r = rodar({ tool_name: 'MultiEdit', tool_input: { file_path: 'src/config.js', edits: [{ new_string: 'const a = 1;' }, { new_string: `const k = "${chaveFalsa}";` }] } });
  assert.equal(r.status, 2);
});

test('hook deixa passar escrita limpa e entrada que não é JSON', () => {
  assert.equal(rodar({ tool_name: 'Write', tool_input: { file_path: 'src/novo.js', content: 'export const x = 1;' } }).status, 0);
  const r = spawnSync(process.execPath, ['scripts/bloqueia-segredo.js'], { input: 'isso nao e json', encoding: 'utf8' });
  assert.equal(r.status, 0);
});

test('varredura --tudo não encontra segredo nos arquivos versionados', () => {
  const r = spawnSync(process.execPath, ['scripts/bloqueia-segredo.js', '--tudo'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
