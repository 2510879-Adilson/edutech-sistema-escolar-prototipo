// banco.js - Gerenciador Central de Dados (Compartilhado)

// Inicializa o banco com dados mockados se estiver vazio
function obterBanco() {
    let db = localStorage.getItem('edutech_db');
    if (!db) {
        const dataInicial = {
            listaAlunos: [
                { id: 101, nome: "Alice Medeiros", materia: "Sistemas de Informação", notasModulos: { n1: 22, n2: 20, n3: 21, n4: 18 }, faltas: 2, pendenciaFinanceira: false, statusMatricula: "Matriculado", historicoConclusoes: [] },
                { id: 102, nome: "Bruno Carvalho", materia: "Não Alocado", notasModulos: { n1: null, n2: null, n3: null, n4: null }, faltas: 0, pendenciaFinanceira: true, statusMatricula: "Aguardando Escolha", historicoConclusoes: [] },
                { id: 103, nome: "Mariana Costa", materia: "Engenharia de Software", notasModulos: { n1: 15, n2: 12, n3: null, n4: null }, faltas: 12, pendenciaFinanceira: false, statusMatricula: "Matriculado", historicoConclusoes: [] }
            ],
            professores: ["Prof. Dr. Carlos Silva", "Profa. Msc. Ana Beatriz"],
            turmas: ["Sistemas de Informação", "Engenharia de Software", "Desenvolvimento Web"],
            vinculosProfessores: {
                "Prof. Dr. Carlos Silva": ["Sistemas de Informação"],
                "Profa. Msc. Ana Beatriz": ["Engenharia de Software"]
            }
        };
        localStorage.setItem('edutech_db', JSON.stringify(dataInicial));
        return dataInicial;
    }
    return JSON.parse(db);
}

function salvarBanco(db) {
    localStorage.setItem('edutech_db', JSON.stringify(db));
}

// Verifica o status do usuário logado e protege as páginas
function checarSessao(perfilEsperado) {
    const session = localStorage.getItem('session_user');
    if (!session) {
        window.location.href = "../login.html";
        return null;
    }
    const dadosSessao = JSON.parse(session);
    if (perfilEsperado && dadosSessao.perfil !== perfilEsperado) {
        window.location.href = "../login.html";
        return null;
    }
    return dadosSessao;
}

function efetuarLogout() {
    localStorage.removeItem('session_user');
    window.location.href = "../login.html";
}

// Regra de Negócio Unificada para calcular a situação de um estudante
function calcularSituacaoAluno(aluno) {
    const n = aluno.notasModulos || { n1: null, n2: null, n3: null, n4: null };
    
    let notasLancadasCount = 0;
    if (n.n1 !== null && n.n1 !== "") notasLancadasCount++;
    if (n.n2 !== null && n.n2 !== "") notasLancadasCount++;
    if (n.n3 !== null && n.n3 !== "") notasLancadasCount++;
    if (n.n4 !== null && n.n4 !== "") notasLancadasCount++;

    const somaNotas = (Number(n.n1)||0) + (Number(n.n2)||0) + (Number(n.n3)||0) + (Number(n.n4)||0);
    const totalFaltas = Number(aluno.faltas) || 0;
    const frequenciaPercent = ((40 - totalFaltas) / 40) * 100;

    let situacao = "Em Andamento";
    if (notasLancadasCount === 4) {
        if (somaNotas >= 60 && frequenciaPercent >= 75) {
            situacao = "Concluído";
        } else {
            situacao = "Retido / Reprovado";
        }
    }

    return {
        somaNotas,
        totalFaltas,
        frequenciaPercent,
        notasLancadasCount,
        situacao
    };
}