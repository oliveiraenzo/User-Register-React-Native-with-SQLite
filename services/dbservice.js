import * as SQLite from 'expo-sqlite';

// --- A MELHORIA PRINCIPAL ---
// Abrimos o banco de dados APENAS UMA VEZ aqui.
// Esta constante 'db' será compartilhada por todas as funções.
const db = SQLite.openDatabaseSync('dbUsuarios.db');

// --- AS FUNÇÕES CONTINUAM AS MESMAS PARA O SEU APP.JS ---

export async function criarTabelaUsuario() {
    const query = `CREATE TABLE IF NOT EXISTS tbUsuarios
        (
            codigo TEXT NOT NULL PRIMARY KEY,
            nome TEXT NOT NULL,
            email TEXT NOT NULL,
            senha TEXT NOT NULL
        )`;
    
    // Usamos a conexão 'db' diretamente, sem precisar abrir ou fechar.
    await db.execAsync(query);
};

export async function obtemTodosUsuarios() {
    // A função 'getAllAsync' já retorna um array de objetos, 
    // então podemos retorná-lo diretamente.
    return await db.getAllAsync('SELECT * FROM tbUsuarios');
}

export async function adicionaUsuario(usuario) {
    const query = 'INSERT INTO tbUsuarios (codigo, nome, email, senha) VALUES (?, ?, ?, ?)';
    const result = await db.runAsync(query, [usuario.codigo, usuario.nome, usuario.email, usuario.senha]);
    
    // Retorna true se uma linha foi inserida, false caso contrário.
    return result.changes > 0;
}

export async function atualizaUsuario(usuario) {
    const query = 'UPDATE tbUsuarios SET nome = ?, email = ?, senha = ? WHERE codigo = ?';
    const result = await db.runAsync(query, [usuario.nome, usuario.email, usuario.senha, usuario.codigo]);
    
    return result.changes > 0;
}

export async function excluiUsuario(codigo) {
    const query = 'DELETE FROM tbUsuarios WHERE codigo = ?';
    const result = await db.runAsync(query, [codigo]);

    return result.changes > 0;
}

export async function excluiTodosUsuarios() {
    await db.execAsync('DELETE FROM tbUsuarios');
}

export async function buscaUsuario(codigo) {
    const query = 'SELECT * FROM tbUsuarios WHERE codigo = ?';
    // getFirstAsync retorna o objeto do usuário diretamente, ou undefined se não encontrar.
    const registro = await db.getFirstAsync(query, [codigo]);

    // Retorna o registro encontrado ou null para manter a consistência.
    return registro ?? null;
}
