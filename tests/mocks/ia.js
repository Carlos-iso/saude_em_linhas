// Mocks da IA: o fetch usado no chat completions (controllers/controller.ai.js)
// e o SDK da OpenAI usado no RAG (services/service.openai.js).
//
// Uso num teste:
//   jest.mock('openai', () => require('./mocks/ia').OpenAIMock);
//   const ia = require('./mocks/ia');
//   beforeEach(() => ia.resetarIaMock());
//   ia.mockFetchIA();                    // IA responde a análise padrão
//   ia.mockFetchIA({ nivel_urgencia: 3 }); // sobrescreve campos da análise
//   ia.mockFetchIAFalha(500);            // IA responde com erro HTTP
//   ia.mockFetchIAFalhaRede();           // fetch rejeita (sem rede)
//   ia.openai.responses.create.mockResolvedValueOnce({ output_text: '...' });
//   ia.openai.audio.transcriptions.create.mockResolvedValueOnce({ text: '...' });

const analisePadrao = {
  conselho: 'Olá,\nObrigado por compartilhar.\nAtenciosamente,\nSistema de Apoio Emocional',
  nivel_urgencia: 1,
  emocao: { nome_emocao: 'cansaço', categoria: 'burnout', nivel_risco: 'medio' },
  musicas: [{ titulo: 'Música', artista: 'Artista', url: 'https://open.spotify.com/track/x' }],
  livros: [{ titulo: 'Livro', autor: 'Autor', descricao: 'Descrição' }],
  links: [{ titulo: 'CVV', descricao: 'Apoio emocional', url: 'https://cvv.org.br' }],
};

// ── SDK da OpenAI ──────────────────────────────────────────────────────────
const DIMENSOES = 1536;
const vetorFalso = () => new Array(DIMENSOES).fill(0.01);

const openai = {
  embeddings: { create: jest.fn() },
  files: { create: jest.fn() },
  responses: { create: jest.fn() },
  audio: { transcriptions: { create: jest.fn() } },
};

// `new OpenAI(...)` devolve sempre a mesma instância mockada.
function OpenAIMock() {
  return openai;
}
OpenAIMock.default = OpenAIMock;
OpenAIMock.OpenAI = OpenAIMock;

// ── fetch (chat completions) ───────────────────────────────────────────────
function respostaChat(conteudo) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ choices: [{ message: { content: conteudo }, finish_reason: 'stop' }] }),
    text: async () => conteudo,
  };
}

function mockFetchIA(sobrescrever = {}) {
  const dados = { ...analisePadrao, ...sobrescrever };
  global.fetch = jest.fn().mockResolvedValue(respostaChat(JSON.stringify(dados)));
  return global.fetch;
}

function mockFetchIAConteudo(conteudoBruto) {
  global.fetch = jest.fn().mockResolvedValue(respostaChat(conteudoBruto));
  return global.fetch;
}

function mockFetchIAFalha(status = 500, corpo = 'erro interno') {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status,
    json: async () => ({ error: { message: corpo } }),
    text: async () => corpo,
  });
  return global.fetch;
}

function mockFetchIAFalhaRede(mensagem = 'fetch failed') {
  global.fetch = jest.fn().mockRejectedValue(new Error(mensagem));
  return global.fetch;
}

function resetarIaMock() {
  openai.embeddings.create.mockReset();
  openai.embeddings.create.mockImplementation(async ({ input }) => ({
    data: (Array.isArray(input) ? input : [input]).map(() => ({ embedding: vetorFalso() })),
  }));
  openai.files.create.mockReset();
  openai.files.create.mockResolvedValue({ id: 'file-teste' });
  openai.responses.create.mockReset();
  openai.responses.create.mockResolvedValue({ output_text: 'Carta de apoio de teste' });
  openai.audio.transcriptions.create.mockReset();
  openai.audio.transcriptions.create.mockResolvedValue({ text: 'Texto transcrito de teste' });
  mockFetchIA();
}

resetarIaMock();

module.exports = {
  analisePadrao,
  openai,
  OpenAIMock,
  mockFetchIA,
  mockFetchIAConteudo,
  mockFetchIAFalha,
  mockFetchIAFalhaRede,
  resetarIaMock,
};
