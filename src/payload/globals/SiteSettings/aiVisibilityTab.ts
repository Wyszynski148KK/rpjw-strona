import type { Tab } from 'payload'

export const aiVisibilityTab: Tab = {
  label: 'Widoczność w AI',
  description:
    'Czy wyszukiwarki i asystenci AI (np. ChatGPT, Perplexity, Claude, Gemini) mogą czytać stronę. Zmiana działa od razu po zapisaniu.',
  fields: [
    {
      name: 'aiVisibility',
      label: 'Widoczność w AI',
      type: 'group',
      fields: [
        {
          name: 'allowSearchBots',
          label: 'Pozwól wyszukiwarkom AI cytować stronę',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description:
              'Asystenci AI mogą odpowiadać na pytania na podstawie strony i podawać link do źródła. Zalecane: włączone.',
          },
        },
        {
          name: 'allowTrainingBots',
          label: 'Pozwól używać treści do trenowania modeli AI',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description:
              'Wyłączenie prosi firmy AI, aby nie używały tekstów ze strony do trenowania modeli. Nie wpływa na pozycję w Google.',
          },
        },
        {
          name: 'llmsTxtEnabled',
          label: 'Udostępniaj llms.txt',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description:
              'Pliki /llms.txt i /llms-full.txt ze streszczeniem i treścią strony dla asystentów AI. Tworzą się automatycznie z opublikowanych treści.',
          },
        },
      ],
    },
  ],
}
