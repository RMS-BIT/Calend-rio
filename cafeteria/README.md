# Café da Esquina — landing page

Landing page animada para uma cafeteria de bairro. Três arquivos, sem build e
sem dependências: basta abrir `index.html` no navegador.

```
cafeteria/
├── index.html    estrutura e ilustrações em SVG
├── estilo.css    paleta, layout e animações
└── animacoes.js  comportamento (revelações, filtros, status de horário)
```

## Seções

| Seção | Conteúdo |
| --- | --- |
| Hero | Xícara ilustrada com vapor, grãos caindo, contadores animados |
| Faixa | Marquise horizontal com os itens do balcão |
| A casa | Fachada ilustrada em SVG e a história do lugar |
| Cardápio | Oito itens com filtro por categoria |
| Onde e quando | Horários, status "aberto agora" e mapa ilustrativo |

## Animações

Revelação dos blocos por `IntersectionObserver`, parallax leve no scroll,
inclinação da xícara seguindo o ponteiro, vapor e grãos em CSS puro,
placa da fachada balançando e onda no pino do mapa.

O status de funcionamento é calculado a partir do relógio local do visitante
(segunda a sexta 7h–19h, sábado 8h–18h, domingo 8h–13h) e se atualiza a cada
minuto. O dia corrente é destacado na tabela de horários.

## Acessibilidade

- `prefers-reduced-motion: reduce` desliga animações, parallax, inclinação e grãos.
- Conteúdo visível mesmo sem JavaScript: o estado inicial oculto só é aplicado
  quando a classe `js` entra no `<html>`.
- Link "pular para o conteúdo", foco visível, menu mobile com `aria-expanded`,
  ilustrações com `role="img"` e rótulo, ou `aria-hidden` quando decorativas.

## Conteúdo

Nome, endereço, preços e histórias são fictícios, criados apenas para a
demonstração. Não há aqui dado de estabelecimento real a ser verificado.
