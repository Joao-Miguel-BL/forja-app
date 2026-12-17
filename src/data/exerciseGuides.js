import { DEFAULT_EXERCISES, getExerciseMeta } from './exercises.js';

export const EXERCISE_DB_IMAGE_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

export const EXERCISE_GUIDES = {
  // 1) Peito
  supino_reto: {
    dbId: 'Barbell_Bench_Press_-_Medium_Grip',
    posicao: 'Deite no banco plano com os pés firmes no chão, escápulas retraídas e pegada um pouco mais larga que os ombros.',
    execucao: 'Desça a barra de forma controlada até tocar levemente o meio do peito e empurre estendendo os cotovelos.',
    erroComum: 'Abrir os cotovelos a 90° ou tirar o quadril do banco ao empurrar.'
  },
  supino_inclinado_halter: {
    dbId: 'Incline_Dumbbell_Press',
    posicao: 'Ajuste o banco entre 30° e 45°, apoie bem as costas e alinhe os halteres acima do peitoral superior.',
    execucao: 'Desça os halteres lateralmente com cotovelos em ~45° e suba aproximando-os sem bater um no outro.',
    erroComum: 'Inclinar o banco demais (acima de 45°), jogando a carga toda para os ombros.'
  },
  supino_maquina: {
    dbId: 'Machine_Bench_Press',
    posicao: 'Ajuste o banco para que as manoplas fiquem alinhadas com a linha média do peitoral e mantenha os ombros baixos.',
    execucao: 'Empurre as manoplas à frente contraindo o peito e controle o retorno sem soltar o peso.',
    erroComum: 'Projetar os ombros para frente no final do movimento perdendo a retração escapular.'
  },
  peck_deck: {
    dbId: 'Butterfly',
    posicao: 'Ajuste o assento para alinhar os braços na altura dos ombros/peito e apoie antebraços ou mãos com leve flexão de cotovelo.',
    execucao: 'Feche os braços à frente contraindo o peitoral por 1 segundo e retorne devagar alongando o peito.',
    erroComum: 'Descolar as costas do encosto para fechar a carga com impulso.'
  },
  crossover_alto: {
    dbId: 'Cable_Crossover',
    posicao: 'Posicione as polias acima da cabeça, dê um passo à frente para estabilizar e incline levemente o tronco.',
    execucao: 'Puxe os cabos para baixo e para o centro na linha do abdômen, mantendo os cotovelos semiflexionados.',
    erroComum: 'Transformar o movimento em empurrão de tríceps dobrando muito os cotovelos.'
  },
  crossover_baixo: {
    dbId: 'Low_Cable_Crossover',
    posicao: 'Coloque as polias na posição mais baixa, segure os pegadores com palmas voltadas para cima e tronco estável.',
    execucao: 'Eleve os braços em arco até a altura do peitoral superior/ombros e retorne sob controle.',
    erroComum: 'Balançar o tronco para trás para ajudar na subida.'
  },
  crucifixo_halter: {
    dbId: 'Dumbbell_Flyes',
    posicao: 'Deite no banco plano segurando os halteres acima do peito com palmas voltadas uma para a outra e cotovelos levemente dobrados.',
    execucao: 'Abra os braços em arco amplo até sentir alongar o peitoral e feche mantendo o mesmo ângulo nos cotovelos.',
    erroComum: 'Descer os halteres além da linha dos ombros sobrecarregando a articulação.'
  },
  paralelas_peito: {
    dbId: 'Dips_-_Chest_Version',
    posicao: 'Segure nas barras paralelas inclinando o tronco ligeiramente à frente e mantendo os cotovelos apontando levemente para fora.',
    execucao: 'Desça controladamente até os ombros ficarem próximos à linha dos cotovelos e empurre de volta.',
    erroComum: 'Manter o tronco totalmente vertical, transferindo o foco apenas para o tríceps.'
  },

  // 2) Costas
  puxada_frontal: {
    dbId: 'Wide-Grip_Lat_Pulldown',
    posicao: 'Prenda as coxas no apoio, segure a barra em pegada aberta pronada e estufe levemente o peito.',
    execucao: 'Puxe a barra em direção ao topo do peito levando os cotovelos para baixo e para trás.',
    erroComum: 'Jogar o tronco muito para trás usando embalo da lombar.'
  },
  puxada_triangulo: {
    dbId: 'Close-Grip_Front_Lat_Pulldown',
    posicao: 'Encaixe o triângulo na polia alta, trave as pernas no apoio e mantenha a coluna neutra.',
    execucao: 'Puxe o triângulo até a altura do esterno aproximando as escápulas e suba alongando os dorsais.',
    erroComum: 'Encolher os ombros em direção às orelhas durante a puxada.'
  },
  remada_curvada: {
    dbId: 'Bent_Over_Barbell_Row',
    posicao: 'Flexione levemente os joelhos, incline o tronco a ~45° mantendo a lombar firme e pegada na largura dos ombros.',
    execucao: 'Puxe a barra em direção ao umbigo apertando as costas no topo e desça sem arredondar a coluna.',
    erroComum: 'Subir o tronco a cada repetição ou curvar a região lombar.'
  },
  remada_baixa: {
    dbId: 'Seated_Cable_Rows',
    posicao: 'Sente com os joelhos semiflexionados nos apoios, coluna ereta e peito aberto.',
    execucao: 'Puxe o pegador até o abdômen deslizando os cotovelos rente ao corpo e estenda os braços devagar.',
    erroComum: 'Fazer movimento pendular exagerado com o tronco para trás e para frente.'
  },
  remada_unilateral: {
    dbId: 'One-Arm_Dumbbell_Row',
    posicao: 'Apoie um joelho e a mão do mesmo lado no banco mantendo as costas paralelas ao chão.',
    execucao: 'Puxe o halter em direção ao quadril mantendo o cotovelo próximo ao tronco.',
    erroComum: 'Girar o tronco para o lado na tentativa de subir um halter pesado demais.'
  },
  remada_cavalinho: {
    dbId: 'T-Bar_Row_with_Handle',
    posicao: 'Posicione os pés firmes na plataforma, dobre o quadril mantendo a coluna reta e segure o pegador.',
    execucao: 'Puxe a carga em direção ao peito/abdômen fechando as escápulas no ponto alto.',
    erroComum: 'Arredondar a parte alta e baixa das costas por excesso de peso.'
  },
  pulldown: {
    dbId: 'Straight-Arm_Pulldown',
    posicao: 'Em pé diante da polia alta, incline levemente o tronco e segure a barra ou corda com os braços quase estendidos.',
    execucao: 'Desça os braços em arco até as mãos encostarem na frente das coxas focando nos dorsais.',
    erroComum: 'Dobrar e estender os cotovelos transformando o exercício em tríceps pulley.'
  },
  barra_fixa: {
    dbId: 'Pullups',
    posicao: 'Segure a barra fixa com pegada pronada um pouco além da largura dos ombros e ative o abdômen.',
    execucao: 'Puxe o corpo até o queixo passar da linha da barra e desça até estender quase totalmente os braços.',
    erroComum: 'Dar impulso com as pernas ou fazer meias repetições sem descer completamente.'
  },

  // 3) Ombros
  desenvolvimento_halter: {
    dbId: 'Dumbbell_Shoulder_Press',
    posicao: 'Sente com as costas bem apoiadas, halteres na altura das orelhas e cotovelos ligeiramente à frente do tronco.',
    execucao: 'Empurre os halteres acima da cabeça sem travar totalmente os cotovelos e desça até a linha das orelhas.',
    erroComum: 'Hiperextender a lombar arquivando demais as costas ao subir a carga.'
  },
  desenvolvimento_maquina: {
    dbId: 'Machine_Shoulder_Military_Press',
    posicao: 'Ajuste o banco para que os pegadores fiquem na altura dos ombros com os antebraços verticais.',
    execucao: 'Empurre para cima de forma fluida e controle a descida até manter tensão contínua.',
    erroComum: 'Desencostar os glúteos ou a lombar do encosto.'
  },
  elevacao_lateral: {
    dbId: 'Side_Lateral_Raise',
    posicao: 'Em pé com halteres ao lado do corpo, joelhos destravados e tronco levemente inclinado à frente.',
    execucao: 'Eleve os braços lateralmente até a altura dos ombros conduzindo pelos cotovelos.',
    erroComum: 'Subir os halteres além da linha dos ombros ou balançar o corpo para começar o movimento.'
  },
  elevacao_lateral_polia: {
    dbId: 'Cable_Seated_Lateral_Raise',
    posicao: 'Posicione a polia na altura baixa/média, segure o pegador mantendo o braço levemente flexionado.',
    execucao: 'Eleve o braço lateralmente até a altura do ombro mantendo tensão constante do cabo.',
    erroComum: 'Encolher o trapézio superior durante a subida.'
  },
  elevacao_frontal: {
    dbId: 'Front_Dumbbell_Raise',
    posicao: 'Em pé, segure os halteres à frente das coxas com os ombros encaixados e abdômen firme.',
    execucao: 'Eleve os braços à frente até a linha dos olhos/ombros e desça controladamente.',
    erroComum: 'Jogar o quadril para frente para impulsionar a subida.'
  },
  face_pull: {
    dbId: 'Face_Pull',
    posicao: 'Ajuste a corda na polia na altura do rosto e dê um passo para trás mantendo os braços estendidos.',
    execucao: 'Puxe a corda em direção à testa abrindo os cotovelos e girando os punhos para trás.',
    erroComum: 'Puxar em direção ao peito com cotovelos baixos, perdendo o foco no deltoide posterior.'
  },
  crucifixo_inverso: {
    dbId: 'Reverse_Machine_Flyes',
    posicao: 'Sente de frente para o aparelho ajustando o banco para os braços alinharem com os ombros.',
    execucao: 'Abra os braços para trás focando no deltoide posterior sem juntar demais as escápulas à força.',
    erroComum: 'Usar carga excessiva e compensar dobrando os cotovelos ou jogando o tronco.'
  },

  // 4) Trapézio
  encolhimento_halter: {
    dbId: 'Dumbbell_Shrug',
    posicao: 'Em pé, segure os halteres ao lado do corpo com os braços totalmente estendidos e postura ereta.',
    execucao: 'Eleve os ombros verticalmente em direção às orelhas, segure 1 segundo no topo e desça devagar.',
    erroComum: 'Girar os ombros em círculos ou flexionar os cotovelos para puxar o peso.'
  },
  encolhimento_barra: {
    dbId: 'Barbell_Shrug',
    posicao: 'Segure a barra à frente das coxas na largura dos ombros com abdômen contraído.',
    execucao: 'Suba os ombros o máximo possível em linha reta e retorne controladamente.',
    erroComum: 'Inclinar a cabeça para frente ou dobrar os braços.'
  },
  remada_alta: {
    dbId: 'Upright_Barbell_Row',
    posicao: 'Segure a barra na frente do corpo com pegada na largura dos ombros (evite pegada muito fechada).',
    execucao: 'Puxe a barra rente ao corpo levando os cotovelos até a altura dos ombros.',
    erroComum: 'Subir os punhos acima dos cotovelos ou usar pegada muito estreita causando desconforto no ombro.'
  },
  encolhimento_polia: {
    dbId: 'Cable_Shrugs',
    posicao: 'Em pé diante da polia baixa, segure a barra reta com braços estendidos e tronco firme.',
    execucao: 'Eleve os ombros verticalmente contra a resistência constante do cabo e controle a descida.',
    erroComum: 'Balançar o tronco para trás durante o encolhimento.'
  },
  encolhimento_maquina: {
    dbId: 'Leverage_Shrug',
    posicao: 'Posicione-se na máquina articulada com pés firmes e pegada neutra alinhada ao corpo.',
    execucao: 'Eleve os ombros em linha vertical segurando a contração máxima no topo.',
    erroComum: 'Fazer repetições curtas e rápidas demais sem alongar na descida.'
  },

  // 5) Bíceps
  rosca_direta: {
    dbId: 'Barbell_Curl',
    posicao: 'Em pé, segure a barra em pegada supinada na largura dos ombros e cotovelos colados ao lado do tronco.',
    execucao: 'Flexione os cotovelos levando a barra até a altura do peito sem mover os ombros à frente.',
    erroComum: 'Jogar a lombar para trás para balançar e roubar na subida.'
  },
  rosca_martelo: {
    dbId: 'Hammer_Curls',
    posicao: 'Em pé com halteres ao lado do corpo e palmas voltadas uma para a outra (pegada neutra).',
    execucao: 'Suba os halteres mantendo os punhos neutros e os cotovelos fixos ao lado das costelas.',
    erroComum: 'Abrir os cotovelos para fora ou girar o punho no meio da subida.'
  },
  rosca_scott: {
    dbId: 'Preacher_Curl',
    posicao: 'Ajuste o banco Scott de modo que as axilas apoiem confortavelmente no topo da almofada.',
    execucao: 'Desça a barra controladamente quase estendendo os braços e suba contraindo o bíceps.',
    erroComum: 'Desencostar os tríceps do apoio ou descer rápido demais no fundo.'
  },
  rosca_inclinada: {
    dbId: 'Incline_Dumbbell_Curl',
    posicao: 'Sente em banco inclinado a ~45° deixando os braços caírem verticalmente atrás da linha do tronco.',
    execucao: 'Flexione os cotovelos mantendo-os apontados para o chão do início ao fim.',
    erroComum: 'Levar os cotovelos para frente na subida, anulando o alongamento extra.'
  },
  rosca_polia: {
    dbId: 'Standing_Biceps_Cable_Curl',
    posicao: 'Fique em pé diante da polia baixa segurando a barra reta com cotovelos fixos ao lado do corpo.',
    execucao: 'Suba a barra mantendo tensão contínua do cabo e desça sem perder o controle.',
    erroComum: 'Ficar muito longe da polia ou balançar os ombros.'
  },
  rosca_concentrada: {
    dbId: 'Concentration_Curls',
    posicao: 'Sente na ponta do banco, apoie a parte posterior do braço na face interna da coxa.',
    execucao: 'Flexione o cotovelo levando o halter em direção ao ombro com máxima contração no topo.',
    erroComum: 'Mover o tronco ou empurrar o cotovelo contra a perna para ganhar impulso.'
  },

  // 6) Tríceps
  triceps_corda: {
    dbId: 'Triceps_Pushdown_-_Rope_Attachment',
    posicao: 'Segure a corda na polia alta com tronco levemente inclinado e cotovelos travados junto ao corpo.',
    execucao: 'Estenda os cotovelos para baixo abrindo as pontas da corda ao final do movimento.',
    erroComum: 'Mover os cotovelos para frente e para trás durante a extensão.'
  },
  triceps_testa: {
    dbId: 'Lying_Triceps_Press',
    posicao: 'Deite no banco plano segurando a barra W acima do peito/rosto com cotovelos apontados para o teto.',
    execucao: 'Flexione apenas os cotovelos descendo a barra próximo à testa/topo da cabeça e estenda.',
    erroComum: 'Deixar os cotovelos abrirem muito para os lados.'
  },
  triceps_frances: {
    dbId: 'Standing_Dumbbell_Triceps_Extension',
    posicao: 'Segure o halter acima da cabeça com as duas mãos e mantenha os cotovelos próximos às orelhas.',
    execucao: 'Desça o halter atrás da cabeça alongando bem o tríceps e estenda para cima.',
    erroComum: 'Arquear excessivamente a lombar ou abrir os cotovelos para fora.'
  },
  triceps_barra_v: {
    dbId: 'Triceps_Pushdown_-_V-Bar_Attachment',
    posicao: 'Segure a barra V/reta na polia alta com ombros abaixados e cotovelos fixos na lateral do tronco.',
    execucao: 'Empurre a barra até a extensão completa dos cotovelos e suba até cerca de 90°.',
    erroComum: 'Subir as mãos até o queixo tirando os cotovelos do lugar.'
  },
  triceps_coice: {
    dbId: 'Tricep_Dumbbell_Kickback',
    posicao: 'Incline o tronco à frente mantendo o braço paralelo ao chão e cotovelo fixo na altura das costas.',
    execucao: 'Estenda o antebraço para trás até alinhar com o braço e segure 1 segundo.',
    erroComum: 'Deixar o cotovelo cair abaixo da linha do tronco ou balançar o halter.'
  },
  mergulho_banco: {
    dbId: 'Dips_-_Triceps_Version',
    posicao: 'Segure nas paralelas ou banco com o tronco mais vertical e cotovelos apontando para trás.',
    execucao: 'Desça dobrando os cotovelos até ~90° e empurre estendendo os braços.',
    erroComum: 'Deixar os ombros rolarem para frente na descida.'
  },

  // 7) Antebraço
  rosca_punho_barra: {
    dbId: 'Palms-Up_Barbell_Wrist_Curl_Over_A_Bench',
    posicao: 'Apoie os antebraços nas coxas ou banco com as palmas voltadas para cima e punhos livres na borda.',
    execucao: 'Deixe a barra descer até a ponta dos dedos e flexione o punho para cima.',
    erroComum: 'Tirar os antebraços do apoio durante a repetição.'
  },
  rosca_punho_inversa: {
    dbId: 'Palms-Down_Wrist_Curl_Over_A_Bench',
    posicao: 'Apoie os antebraços no banco com as palmas voltadas para baixo (pegada pronada).',
    execucao: 'Estenda o dorso da mão para cima focando nos extensores do antebraço e controle a descida.',
    erroComum: 'Usar carga alta demais e fazer amplitude mínima.'
  },
  rosca_inversa_barra: {
    dbId: 'Reverse_Barbell_Curl',
    posicao: 'Em pé, segure a barra com palmas voltadas para baixo na largura dos ombros.',
    execucao: 'Flexione os cotovelos mantendo os punhos firmes e alinhados com o antebraço.',
    erroComum: 'Dobrar os punhos para baixo ou balançar o tronco.'
  },
  rosca_zottman: {
    dbId: 'Zottman_Curl',
    posicao: 'Em pé com halteres ao lado do corpo em pegada supinada (palmas para cima).',
    execucao: 'Suba como rosca normal, gire os punhos para pronado no topo e desça devagar.',
    erroComum: 'Descer rápido demais na fase excêntrica desperdiçando o trabalho do antebraço.'
  },
  farmer_walk: {
    dbId: 'Farmers_Walk',
    posicao: 'Segure dois halteres pesados ao lado do corpo com peito aberto, ombros encaixados e abdômen firme.',
    execucao: 'Caminhe com passos curtos e controlados mantendo o tronco reto sem pender para os lados.',
    erroComum: 'Deixar os ombros caírem para frente ou caminhar com coluna curvada.'
  },
  rosca_punho_polia: {
    dbId: 'Cable_Wrist_Curl',
    posicao: 'Ajoelhe ou sente diante da polia baixa apoiando os antebraços sobre um banco ou coxas.',
    execucao: 'Flexione os punhos puxando a barra contra a resistência constante do cabo.',
    erroComum: 'Puxar com o bíceps tirando o antebraço do apoio.'
  },

  // 8) Quadríceps
  agachamento_livre: {
    dbId: 'Barbell_Full_Squat',
    posicao: 'Apoie a barra no trapézio, pés na largura dos ombros com pontas levemente abertas e core travado.',
    execucao: 'Desça flexionando quadril e joelhos alinhados com os pés até quebrar a paralela e empurre o chão.',
    erroComum: 'Deixar os joelhos entrarem para dentro (valgo) ou arredondar a lombar no fundo.'
  },
  agachamento_hack: {
    dbId: 'Hack_Squat',
    posicao: 'Apoie totalmente lombar e ombros no carro do Hack, pés firmes na plataforma na largura do quadril.',
    execucao: 'Desça controlando até amplitude máxima sem tirar a lombar do encosto e empurre pelos calcanhares.',
    erroComum: 'Descolar o quadril/lombar do apoio no ponto mais baixo ou travar os joelhos no topo.'
  },
  leg_press_45: {
    dbId: 'Leg_Press',
    posicao: 'Apoie totalmente costas e glúteos no banco, pés alinhados na plataforma na largura dos ombros.',
    execucao: 'Desça a plataforma até os joelhos formarem ~90° ou mais sem tirar o quadril do banco e empurre.',
    erroComum: 'Travar os joelhos em hiperextensão no topo ou levantar o quadril do assento.'
  },
  leg_press_90: {
    dbId: 'Narrow_Stance_Leg_Press',
    posicao: 'Posicione o quadril bem encostado no banco e coloque os pés mais baixos na plataforma para ênfase no quad.',
    execucao: 'Controle a descida sem tirar os calcanhares da chapa e empurre de forma contínua.',
    erroComum: 'Tirar os calcanhares da plataforma jogando pressão excessiva nos joelhos.'
  },
  cadeira_extensora: {
    dbId: 'Leg_Extensions',
    posicao: 'Ajuste o encosto para alinhar o eixo da máquina com os joelhos e o rolo acima dos tornozelos.',
    execucao: 'Estenda os joelhos contraindo o quadríceps por 1 segundo no topo e desça sem bater os pesos.',
    erroComum: 'Chutar a carga com impulso ou desencostar o quadril do banco.'
  },
  afundo_bulgaro: {
    dbId: 'Split_Squat_with_Dumbbells',
    posicao: 'Apoie o peito de um pé no banco atrás de você e dê um passo firme à frente com a perna de trabalho.',
    execucao: 'Desça levando o joelho de trás em direção ao chão mantendo o tronco estável e empurre pelo pé da frente.',
    erroComum: 'Deixar o joelho da frente cair para dentro ou dar passo curto demais.'
  },
  agachamento_smith: {
    dbId: 'Smith_Machine_Squat',
    posicao: 'Encaixe a barra guiada no trapézio com os pés levemente à frente da linha da barra.',
    execucao: 'Desça com controle mantendo a coluna neutra e suba empurrando firme pelo meio dos pés.',
    erroComum: 'Colocar os pés muito para trás, forçando a lombar.'
  },

  // 9) Posterior
  mesa_flexora: {
    dbId: 'Lying_Leg_Curls',
    posicao: 'Deite na mesa alinhando os joelhos logo fora da borda do banco e o rolo acima dos calcanhares.',
    execucao: 'Flexione os joelhos puxando o rolo em direção aos glúteos sem levantar o quadril do banco.',
    erroComum: 'Descolar o quadril do banco na tentativa de completar a flexão.'
  },
  cadeira_flexora: {
    dbId: 'Seated_Leg_Curl',
    posicao: 'Ajuste o encosto, alinhe os joelhos com o eixo de rotação e trave a almofada superior sobre as coxas.',
    execucao: 'Puxe os calcanhares para baixo e para trás com controle e retorne alongando os posteriores.',
    erroComum: 'Usar impulso do tronco na descida ou deixar o rolo solto nas coxas.'
  },
  stiff: {
    dbId: 'Stiff-Legged_Barbell_Deadlift',
    posicao: 'Segure a barra à frente das coxas com joelhos levemente destravados, coluna reta e ombros encaixados.',
    execucao: 'Empurre o quadril para trás deslizando a barra rente às pernas até sentir alongar o posterior e retorne.',
    erroComum: 'Arredondar a coluna lombar ou afastar a barra do corpo.'
  },
  flexora_em_pe: {
    dbId: 'Standing_Leg_Curl',
    posicao: 'Apoie a coxa da perna ativa no suporte da máquina mantendo o quadril encaixado.',
    execucao: 'Flexione um joelho por vez elevando o calcanhar ao máximo e controle a volta.',
    erroComum: 'Inclinar o quadril para frente ao subir a perna.'
  },
  terra_romeno_halter: {
    dbId: 'Stiff-Legged_Dumbbell_Deadlift',
    posicao: 'Em pé com halteres à frente das coxas, joelhos semiflexionados e escápulas firmes.',
    execucao: 'Incline o tronco empurrando o quadril para trás até metade da canela e contraia glúteos/posterior ao subir.',
    erroComum: 'Transformar em agachamento dobrando demais os joelhos ou curvar as costas.'
  },
  banco_romano: {
    dbId: 'Hyperextensions_Back_Extensions',
    posicao: 'Ajuste o apoio logo abaixo da linha do quadril permitindo flexão livre da articulação.',
    execucao: 'Desça com a coluna neutra e suba contraindo glúteos e posteriores até alinhar o tronco.',
    erroComum: 'Hiperextender demais a lombar acima da linha reta no topo.'
  },
  levantamento_terra: {
    dbId: 'Barbell_Deadlift',
    posicao: 'Barra sobre o meio dos pés, pegada por fora das pernas, quadril encaixado e peito alto antes de puxar.',
    execucao: 'Empurre o chão com as pernas mantendo a barra colada ao corpo e finalize travando quadril e glúteos.',
    erroComum: 'Puxar com as costas curvadas ou começar com a barra longe das canelas.'
  },

  // 10) Glúteos
  elevacao_pelvica: {
    dbId: 'Barbell_Hip_Thrust',
    posicao: 'Apoie a ponta inferior das escápulas no banco, barra almofadada sobre o quadril e pés firmes.',
    execucao: 'Empurre o quadril para cima contraindo forte os glúteos até alinhar coxas e tronco (canelas a 90°).',
    erroComum: 'Hiperextender a lombar no topo ou colocar os pés muito perto/longe demais.'
  },
  cadeira_abdutora: {
    dbId: 'Thigh_Abductor',
    posicao: 'Sente com a coluna apoiada (ou leve inclinação controlada) e ajuste a amplitude inicial.',
    execucao: 'Empurre as pernas para fora contraindo os glúteos laterais e feche devagar.',
    erroComum: 'Bater os pesos no retorno perdendo a tensão na porção final.'
  },
  gluteo_polia: {
    dbId: 'One-Legged_Cable_Kickback',
    posicao: 'Prenda a tornozeleira na polia baixa, apoie as mãos na estrutura e estabilize o core.',
    execucao: 'Chute a perna para trás contraindo o glúteo sem girar o quadril nem arquear a lombar.',
    erroComum: 'Dobrar e balançar a lombar para jogar a perna mais alto.'
  },
  bulgaro_gluteo: {
    dbId: 'Smith_Single-Leg_Split_Squat',
    posicao: 'Dê um passo ligeiramente mais longo à frente e incline sutilmente o tronco à frente mantendo coluna reta.',
    execucao: 'Desça levando o quadril para trás e suba empurrando firme pelo calcanhar da perna da frente.',
    erroComum: 'Deixar o joelho avançar demais com passo curto, mudando o foco do glúteo.'
  },
  passada_avanco: {
    dbId: 'Dumbbell_Lunges',
    posicao: 'Em pé com halteres ao lado do corpo, postura alta e abdômen contraído.',
    execucao: 'Dê um passo largo à frente, desça formando ~90° nos dois joelhos e empurre de volta.',
    erroComum: 'Bater o joelho de trás no chão ou perder o equilíbrio na linha estreita dos pés.'
  },
  step_up: {
    dbId: 'Dumbbell_Step_Ups',
    posicao: 'Posicione um pé inteiro sobre o banco firme mantendo o tronco levemente inclinado à frente.',
    execucao: 'Suba empurrando exclusivamente pela perna de cima sem impulsionar com o pé de baixo.',
    erroComum: 'Pular com a perna de trás para iniciar a subida.'
  },
  gluteo_maquina: {
    dbId: 'Glute_Kickback',
    posicao: 'Apoie o antebraço/peito na máquina, encaixe um pé no pedal mantendo o abdômen travado.',
    execucao: 'Empurre a plataforma para trás contraindo o glúteo no pico e volte controlando.',
    erroComum: 'Esticar a lombar ao final do empurrão.'
  },

  // 11) Panturrilha
  panturrilha_pe: {
    dbId: 'Standing_Calf_Raises',
    posicao: 'Apoie a ponta dos pés no degrau com joelhos quase estendidos e calcanhares livres.',
    execucao: 'Desça alongando por 1–2s no fundo e suba ao máximo na ponta dos pés sem dar quiques.',
    erroComum: 'Fazer repetições curtas e rápidas usando o efeito mola do tendão.'
  },
  panturrilha_sentado: {
    dbId: 'Seated_Calf_Raise',
    posicao: 'Sente ajustando o apoio sobre os joelhos e coloque apenas a parte anterior dos pés na base.',
    execucao: 'Desça bem os calcanhares e suba contraindo por 1 segundo no ponto alto.',
    erroComum: 'Fazer o movimento pela metade sem alongar embaixo.'
  },
  panturrilha_leg: {
    dbId: 'Calf_Press_On_The_Leg_Press_Machine',
    posicao: 'Apoie a ponta dos pés na borda inferior da plataforma do Leg Press com joelhos destravados.',
    execucao: 'Empurre a carga usando apenas a flexão plantar dos tornozelos e retorne devagar.',
    erroComum: 'Dobrar os joelhos para ajudar a empurrar a plataforma.'
  },
  panturrilha_smith: {
    dbId: 'Smith_Machine_Calf_Raise',
    posicao: 'Coloque um step sob a barra do Smith e apoie a ponta dos pés com a barra no trapézio.',
    execucao: 'Execute amplitude máxima de descida e subida mantendo o corpo vertical.',
    erroComum: 'Flexionar os joelhos durante a subida.'
  },
  panturrilha_unilateral: {
    dbId: 'Standing_Dumbbell_Calf_Raise',
    posicao: 'Segure um halter em uma mão, apoie a outra para equilíbrio e suba com um pé no degrau.',
    execucao: 'Desça alongando totalmente e suba até o pico de contração antes de trocar a perna.',
    erroComum: 'Acelerar o ritmo para fugir da queimação no final da série.'
  },

  // 12) Abdômen
  abdominal_supra: {
    dbId: 'Crunches',
    posicao: 'Deite de costas com joelhos dobrados, pés apoiados e mãos próximas às têmporas (sem puxar o pescoço).',
    execucao: 'Flexione a coluna tirando os ombros do chão enquanto solta o ar e desça devagar.',
    erroComum: 'Puxar a cabeça com as mãos forçando a cervical.'
  },
  abdominal_infra: {
    dbId: 'Flat_Bench_Lying_Leg_Raise',
    posicao: 'Deite no banco ou colchonete segurando firme atrás ou ao lado do quadril e estenda as pernas.',
    execucao: 'Eleve as pernas até ~90° enrolando levemente a pelve no topo e desça sem arquear a lombar.',
    erroComum: 'Descolar a lombar do banco na descida.'
  },
  prancha_isometrica: {
    dbId: 'Plank',
    posicao: 'Apoie antebraços alinhados abaixo dos ombros e pontas dos pés formando uma linha reta do calcanhar à cabeça.',
    execucao: 'Mantenha abdômen, glúteos e coxas contraídos respirando normalmente pelo tempo alvo.',
    erroComum: 'Deixar o quadril cair em direção ao chão ou subir demais formando um "V".'
  },
  abdominal_polia: {
    dbId: 'Cable_Crunch',
    posicao: 'Ajoelhe diante da polia alta segurando a corda próxima à testa/laterais da cabeça.',
    execucao: 'Enrole a coluna levando os cotovelos em direção às coxas sem sentar nos calcanhares.',
    erroComum: 'Puxar com os braços ou dobrar apenas o quadril mantendo a coluna reta.'
  },
  roda_abdominal: {
    dbId: 'Ab_Roller',
    posicao: 'Ajoelhe segurando a roda com braços estendidos, glúteos contraídos e pelve encaixada.',
    execucao: 'Role à frente mantendo o abdômen travado e retorne puxando pelo core sem quebrar a lombar.',
    erroComum: 'Deixar a lombar ceder e afundar no final da extensão.'
  },
  abdominal_obliquo: {
    dbId: 'Air_Bike',
    posicao: 'Deite com mãos atrás da cabeça sem forçar o pescoço e pernas elevadas.',
    execucao: 'Alterne levando o ombro/cotovelo em direção ao joelho oposto com rotação controlada do tronco.',
    erroComum: 'Girar apenas os cotovelos rápido demais sem rotacionar o tronco.'
  },
  abdominal_maquina: {
    dbId: 'Ab_Crunch_Machine',
    posicao: 'Ajuste o assento alinhando o eixo com o abdômen e apoie bem os pés/pegadores.',
    execucao: 'Flexione o tronco à frente contraindo o reto abdominal e retorne sem soltar o peso.',
    erroComum: 'Puxar a máquina usando a força dos braços e ombros.'
  }
};

export function getExerciseGuideData(exercise, allExercises = DEFAULT_EXERCISES) {
  const exObj =
    typeof exercise === 'string'
      ? allExercises.find((e) => e.id === exercise) || { id: exercise, name: exercise }
      : exercise || {};
  const id = exObj.exerciseId || exObj.id || '';
  const name = exObj.name || 'Exercício';
  const meta = getExerciseMeta(exObj, allExercises);
  const guide = EXERCISE_GUIDES[id] || null;
  const dbId = guide?.dbId || null;

  const images = dbId
    ? [
        `${EXERCISE_DB_IMAGE_BASE}/${dbId}/0.jpg`,
        `${EXERCISE_DB_IMAGE_BASE}/${dbId}/1.jpg`
      ]
    : [];

  const tips = {
    posicao:
      guide?.posicao ||
      'Ajuste a postura, estabilize o core e mantenha as articulações alinhadas antes de iniciar.',
    execucao:
      guide?.execucao ||
      'Execute com amplitude completa e controle na fase excêntrica (descida), mantendo tensão no músculo alvo.',
    erroComum:
      guide?.erroComum ||
      'Evite usar impulso corporal excessivo ou encurtar a amplitude para compensar carga alta.'
  };

  const query = encodeURIComponent(`como fazer ${name} execucao correta`);
  const youtubeUrl = `https://www.youtube.com/results?search_query=${query}`;

  return {
    id,
    name,
    meta,
    dbId,
    images,
    tips,
    youtubeUrl
  };
}
