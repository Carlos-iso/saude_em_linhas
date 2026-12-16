// Mock do pool do PostgreSQL (services/service.db.js).
//
// Uso num teste:
//   jest.mock('../services/service.db', () => require('./mocks/db'));
//   const pool = require('../services/service.db');
//   pool.query.mockRejectedValueOnce(new Error('banco fora'));
//
// Por padrão, pool.query responde como um banco "vazio mas saudável":
//   - INSERT ... RETURNING id_relato  → [{ id_relato: 1 }]
//   - SELECT COUNT(*)                 → [{ count: '1' }] (evita o seed do RAG)
//   - qualquer outra query            → []
// Chame resetarDbMock() no beforeEach para voltar a esse comportamento.

function respostaPadrao(sql) {
  const texto = String(sql);
  if (/RETURNING\s+id_relato/i.test(texto)) return { rows: [{ id_relato: 1 }], rowCount: 1 };
  if (/COUNT\(\*\)/i.test(texto)) return { rows: [{ count: '1' }], rowCount: 1 };
  return { rows: [], rowCount: 0 };
}

const pool = {
  query: jest.fn(),
  connect: jest.fn(),
  end: jest.fn().mockResolvedValue(undefined),
  on: jest.fn(),
  once: jest.fn(),
};

function resetarDbMock() {
  pool.query.mockReset();
  pool.query.mockImplementation(async sql => respostaPadrao(sql));
  pool.connect.mockReset();
  pool.connect.mockResolvedValue({ query: pool.query, release: jest.fn() });
}

resetarDbMock();

module.exports = pool;
module.exports.resetarDbMock = resetarDbMock;
