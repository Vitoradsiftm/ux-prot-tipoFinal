# Justificativa das Escolhas de Interface — Protótipo EducaFin

## Introdução

O EducaFin é um protótipo de alta fidelidade de um aplicativo de controle e educação financeira, desenvolvido com HTML, CSS e JavaScript, totalmente funcional e interativo. As decisões de design da interface não foram arbitrárias: cada escolha visual, de navegação e de feedback foi pensada para reduzir o esforço cognitivo do usuário, facilitar o reconhecimento de padrões e guiar a atenção para o que realmente importa em cada momento. A seguir, essas escolhas são justificadas à luz das teorias de memorização, percepção (Gestalt) e cognição/atenção.

## 1. Memorização (Reconhecimento e Recordação)

A teoria da memorização aplicada à interação humano-computador defende que interfaces devem priorizar o **reconhecimento** sobre a **recordação** — ou seja, o usuário deve conseguir identificar o que precisa fazer olhando para a tela, em vez de precisar lembrar de comandos ou caminhos de cor.

No EducaFin, isso aparece de várias formas:

- **Iconografia consistente e repetida**: cada ação e categoria possui um ícone fixo que se repete em todas as telas onde aparece (por exemplo, o ícone de cofrinho representa sempre "guardar dinheiro/saldo", a seta para cima sempre representa renda, a seta para baixo sempre representa gasto). Essa repetição cria associações visuais estáveis, de modo que o usuário não precisa reler textos para entender o significado de um elemento — ele reconhece pelo símbolo.
- **Cores com significado fixo**: verde está sempre associado a algo positivo (renda, saldo saudável), vermelho está sempre associado a alerta ou gasto. Essa codificação cromática consistente em todas as telas reduz a carga de memória, pois o usuário aprende o "código de cores" uma única vez e o reaplica automaticamente em qualquer parte do app.
- **Posicionamento fixo de elementos estruturais**: o botão de "Voltar" aparece sempre no mesmo lugar (canto superior esquerdo) em todas as telas internas, e o menu de navegação inferior permanece fixo e idêntico em toda a aplicação. Isso cria um modelo mental estável, evitando que o usuário precise re-localizar funções básicas a cada nova tela.
- **Padronização dos cards de destaque**: o card de saldo, o card de resultado da calculadora e o card de fatura do cartão seguem o mesmo padrão visual (mesmo formato, mesma hierarquia tipográfica). Uma vez que o usuário aprende a "ler" um desses cards, ele reconhece automaticamente os demais, sem precisar reaprender a interpretar a informação.

## 2. Percepção (Gestalt)

Os princípios da Gestalt explicam como o cérebro humano agrupa e interpreta elementos visuais como unidades, e não como pontos isolados. Vários desses princípios foram aplicados deliberadamente:

- **Proximidade**: nos formulários (como "Adicionar Gasto"), os campos relacionados (descrição, valor, categoria) ficam visualmente próximos e agrupados em blocos, sinalizando que pertencem a uma mesma unidade de informação. Da mesma forma, na tela de relatório, os totais de uma mesma categoria ficam agrupados, facilitando a leitura comparativa.
- **Semelhança**: os botões de seleção de categoria (Alimentação, Transporte, Contas, Saúde etc.) têm exatamente o mesmo formato, tamanho e estilo visual entre si, comunicando implicitamente que são opções do mesmo conjunto, mutuamente selecionáveis — sem necessidade de texto explicativo adicional.
- **Continuidade**: o fluxo de navegação segue uma progressão lógica e visualmente alinhada (Home → Ação → Confirmação → Retorno à Home), o que ajuda o usuário a perceber o caminho como uma sequência natural, e não como saltos desconexos entre telas.
- **Fechamento**: os ícones utilizados (Font Awesome) são representações simplificadas e estilizadas — por exemplo, o ícone de "balança de prédio" para empréstimo ou o ícone de "casa" para financiamento. O cérebro completa mentalmente esses símbolos reduzidos como representações plenas dos conceitos reais, permitindo comunicação visual rápida mesmo com formas simples.
- **Figura-fundo**: o card de saldo na tela inicial usa um gradiente de cor saturado (verde) sobre um fundo bege neutro e suave do restante da página. Esse contraste faz a informação mais importante — o saldo atual — "saltar" visualmente como figura principal, destacando-se claramente do fundo.

## 3. Cognição e Atenção

A teoria da cognição e atenção orienta que a interface deve apresentar as informações de forma hierárquica, reduzir a carga cognitiva e direcionar o foco do usuário para as ações e alertas mais relevantes em cada momento.

- **Hierarquia de informação clara**: na tela inicial, o saldo atual aparece em destaque máximo (maior tamanho de fonte, posição central, card próprio), seguido por um resumo secundário (total ganho/gasto) e, por último, as ações disponíveis. Essa ordenação reflete a importância relativa de cada informação para a tomada de decisão do usuário.
- **Uma tarefa por tela**: cada tela tem um único objetivo (adicionar um gasto, ou adicionar uma renda, ou consultar o relatório), evitando que o usuário precise dividir atenção entre múltiplas tarefas simultâneas — um princípio direto de redução de carga cognitiva.
- **Sinalização condicional de alertas**: o aviso de "gastando mais do que ganha" só aparece quando a condição realmente ocorre; em situações normais, esse elemento permanece oculto. Isso evita ruído visual constante e reserva o recurso de alerta (cor vermelha, ícone de atenção) apenas para o momento em que ele de fato precisa capturar a atenção do usuário.
- **Revelação progressiva (progressive disclosure)**: nas seções de "Dívidas" e "Cartão de Crédito", os formulários de cadastro ficam ocultos por padrão e só aparecem quando o usuário toca em "Adicionar". Isso mantém a tela inicial dessas seções mais limpa e cognitivamente leve, expondo complexidade apenas sob demanda.
- **Destaque do botão de ação principal**: no menu inferior, o botão central de "Adicionar" tem um destaque visual diferenciado (tamanho maior, cor própria) em relação aos demais itens do menu, guiando a atenção do usuário para a ação mais frequente do aplicativo — registrar uma movimentação financeira.
- **Confirmação para ações irreversíveis**: a ação de "Zerar Dados" exige passar por um modal de confirmação antes de ser executada. Esse passo extra interrompe deliberadamente o fluxo automático do usuário, forçando um momento de atenção consciente antes de uma ação que não pode ser desfeita — prevenindo erros por automatismo.

## Conclusão

As escolhas de interface do EducaFin não se limitam a uma preocupação estética: elas foram estruturadas para reduzir a carga de memória do usuário através de consistência e reconhecimento visual, organizar a informação de forma perceptualmente intuitiva com base nos princípios da Gestalt, e direcionar a atenção do usuário de forma hierárquica e contextual, evitando sobrecarga cognitiva. O resultado é uma interface que busca ser, ao mesmo tempo, visualmente coerente e funcionalmente eficiente para o público-alvo do aplicativo.
