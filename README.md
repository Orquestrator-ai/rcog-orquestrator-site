# TEV Obstétrico — calculadora web

**Aplicativo:** https://rcog.orquestrator.ai/

Calculadora web responsiva do score de fatores de risco para tromboembolismo venoso (TEV) em obstetrícia, preparada para uso educacional em celular, tablet e desktop.

## O que faz

- Permite marcar e desmarcar os fatores de risco.
- Atualiza o **score acumulado em tempo real**.
- Usa o IMC do início da gestação. De 30 a menos de 40 vale 1 ponto, de 40 a menos de 50 vale 2, e a partir de 50 vale 4. Selecionar outra faixa substitui a anterior.
- Distingue a avaliação durante a gestação e no puerpério. O perfil permite ajustar a aparência e entrar na Conta Orquestrator com Apple, Google ou GitHub.
- Funciona em Safari/iPhone, Chrome/Android, Samsung Internet e navegadores modernos de desktop.
- O cálculo roda no navegador e pode ser usado sem conta. A autenticação opcional usa o Firebase da Orquestrator.
- Possui ícone e manifest para melhor experiência ao adicionar à tela inicial.

## Acesso rápido

**Abrir a calculadora:** https://rcog.orquestrator.ai/

## Referência e escopo

A pontuação segue o [Apêndice I do posicionamento de setembro de 2026 sobre a Green-top Guideline nº 37a](https://www.rcog.org.uk/media/bzkdicre/position-statement-gtg37a-final-version.pdf#page=3). A interface web leva ao navegador a experiência do TEV Obstétrico para iPhone, versão 1.0 (build 4), com redação e apresentação da Orquestrator. Esta ferramenta é **educacional** e não substitui julgamento clínico, protocolos institucionais nem consulta à diretriz original vigente.

## Privacidade

Os fatores e a pontuação permanecem na memória da página. Sessão e dados de perfil da Conta Orquestrator são tratados separadamente. Consulte a [política da versão web](privacidade.html).

Acima do rodapé da casa [Orquestrator](https://orquestrator.ai/) ficam [Termos de uso](termos.html), [Privacidade](privacidade.html), [Cookies e anúncios](anuncios.html) e a [Autoria do código](autoria.html). A calculadora usa o cabeçalho do TEV Obstétrico. O rodapé e os componentes institucionais das páginas de políticas usam os arquivos de `casa/`, gerados no repositório do site por `scripts/casas-2/parada.mjs`.

As [preferências de visitas](preferencias-de-visitas/) controlam a medição de uso pelo Contagem.

## Autoria e licença

© 2026 Orquestrator (C&C Health and Research Inova Simples (I.S.)). Esta publicação registra reserva de direitos, respeitadas as licenças anteriores aplicáveis. A consulta e a utilização da interface no site são permitidas; não há nova concessão de licença para reutilizar, modificar, redistribuir ou comercializar o código, salvo autorização escrita do titular ou permissões legais e anteriores aplicáveis.

Versões anteriores foram disponibilizadas sob a licença MIT. Os direitos válidos concedidos nessas versões não são revogados. Consulte o aviso completo em [`LICENSE`](LICENSE) ou na [página de autoria](autoria.html).

A titularidade reivindicada refere-se ao código e aos elementos originais da aplicação. A autoria do código está registrada na [página de autoria](autoria.html). Diretrizes, marcas e conteúdos clínicos de terceiros, incluindo o RCOG, permanecem sob os direitos de seus respectivos titulares.

O código entregue ao navegador continua tecnicamente visível. Os avisos documentam autoria e condições de uso; não constituem bloqueio de cópia nem garantia de resultado jurídico.
