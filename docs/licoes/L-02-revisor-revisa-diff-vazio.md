# L-02 · Revisor pode revisar diff vazio quando a branch já foi mergeada

- **Data e lab:** 28/11, Lab 4 (evidência do Lab 3)
- **Ferramenta e modelo:** opencode, deepseek-v4.1-flash-free

**O que aconteceu (com evidência):** na branch `feat/ca-2-conflito`, o PR #1 já estava mergeado. O comando previsto no `revisor.md`, `git diff origin/main...HEAD`, vinha vazio; as mudanças reais estavam em `git diff` e no arquivo não rastreado `docs/fluxo.yaml`. O revisor só as viu porque o prompt da revisão mandou rodar `git status` + `git diff` explicitamente.

**Esperado:** o revisor percebe que o diff principal está vazio, escolhe o diff efetivo (stage, working tree e não rastreados) e registra qual usou antes do parecer.

**Por que aconteceu:** o passo 1 do revisor assumia que `git diff main...HEAD` sempre contém a mudança; não cobria branch já mergeada nem trabalho não commitado.

**Sugestão:** substituir o passo 1 do `.claude/agents/revisor.md` pela escolha explícita do diff e exigir o registro em Achados.

**Virou regra?** sim: `.claude/agents/revisor.md`, passo 1, neste commit
