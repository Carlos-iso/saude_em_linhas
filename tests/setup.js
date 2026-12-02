// Executado antes de cada arquivo de teste (ver "jest.setupFiles" no package.json).
// Garante que nenhum teste use credenciais reais, mesmo que exista um .env local:
// o dotenv não sobrescreve variáveis que já estão definidas.
process.env.NODE_ENV = 'test';
// Porta 1 em localhost: qualquer conexão real é recusada na hora.
process.env.DATABASE_URL = 'postgresql://teste:teste@127.0.0.1:1/teste';
process.env.IA_API_URL = 'http://ia.invalida.local/v1/chat/completions';
process.env.IA_API_KEY = 'chave-de-teste';
process.env.OPENAI_API_KEY = 'chave-de-teste';
