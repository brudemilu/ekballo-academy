-- =============================================================
-- JORNADA 180° NO GRUPO DO WHATSAPP · todo dia às 5h (issue #304)
--
-- 1) `jornada_dias`   — os 180 dias, de 01/01 a 29/06/2027: 167
--    leituras e 13 domingos de pausa. `youtube_id` começa vazio e é
--    preenchido quando o vídeo do dia é agendado no YouTube.
-- 2) `jornada_envios` — trava de "uma vez por dia" (grupo e avisos).
-- 3) dois jobs: o envio (5 em 5 min, das 5h às 6h55) e a conferência
--    da véspera (20h), que avisa se falta o vídeo de amanhã.
--
-- Versículos: Bíblia Portuguesa Mundial, domínio público.
-- Só o service_role lê e escreve: RLS ligada, sem policy.
-- =============================================================

create table if not exists public.jornada_dias (
  data date primary key,
  dia smallint not null unique check (dia between 1 and 180),
  leitura smallint unique check (leitura between 1 and 167),
  referencia text,
  verso text,
  verso_ref text,
  youtube_id text check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  check (leitura is null or (referencia is not null and verso is not null and verso_ref is not null))
);
alter table public.jornada_dias enable row level security;
comment on table public.jornada_dias is
  'Calendário da Jornada 180° de 2027. leitura nula = domingo de pausa.';

create table if not exists public.jornada_envios (
  data date not null,
  destino text not null,
  enviado_em timestamptz not null default now(),
  primary key (data, destino)
);
alter table public.jornada_envios enable row level security;
comment on table public.jornada_envios is
  'O que da Jornada já saiu em cada dia: o JID do grupo ou "aviso:<assunto>". Evita envio duplicado.';

insert into public.jornada_dias (data, dia, leitura, referencia, verso, verso_ref) values
  ('2027-01-01', 1, 1, 'Gênesis 1 a 7', 'No princípio, Deus criou os céus e a terra.', 'Gênesis 1:1'),
  ('2027-01-02', 2, 2, 'Gênesis 8 a 14', 'Coloco o meu arco-íris na nuvem, e ele será um sinal de uma aliança entre mim e a terra.', 'Gênesis 9:13'),
  ('2027-01-03', 3, 3, 'Gênesis 15 a 21', 'Ele creu no Senhor, que lhe creditou isso como justiça.', 'Gênesis 15:6'),
  ('2027-01-04', 4, 4, 'Gênesis 22 a 28', 'Eis que eu estou com você e o guardarei por onde quer que você vá, e o trarei de volta a esta terra. Pois não o deixarei até que tenha feito aquilo de que lhe falei.', 'Gênesis 28:15'),
  ('2027-01-05', 5, 5, 'Gênesis 29 a 35', 'Ele disse: “Seu nome não será mais Jacó, mas Israel; pois você lutou com Deus e com os homens, e prevaleceu.”', 'Gênesis 32:28'),
  ('2027-01-06', 6, 6, 'Gênesis 36 a 42', 'Mas o Senhor estava com José, e lhe demonstrou bondade, e lhe concedeu favor aos olhos do carcereiro.', 'Gênesis 39:21'),
  ('2027-01-07', 7, 7, 'Gênesis 43 a 49', 'Agora, não se entristeçam, nem fiquem irados com vocês mesmos por terem me vendido para cá, pois foi para preservar vidas que Deus me enviou adiante de vocês.', 'Gênesis 45:5'),
  ('2027-01-08', 8, 8, 'Gênesis 50; Êxodo 1 a 6', 'Deus disse a Moisés: “EU SOU O QUE SOU”, e ele disse: “Você dirá isto aos filhos de Israel: ‘EU SOU me enviou a vocês’.”', 'Êxodo 3:14'),
  ('2027-01-09', 9, 9, 'Êxodo 7 a 13', 'O Senhor ia adiante deles, de dia numa coluna de nuvem para guiá-los no caminho, e de noite numa coluna de fogo para iluminá-los, para que pudessem caminhar de dia e de noite.', 'Êxodo 13:21'),
  ('2027-01-10', 10, null, null, null, null),
  ('2027-01-11', 11, 10, 'Êxodo 14 a 20', 'O Senhor lutará por vocês, e vocês ficarão quietos.', 'Êxodo 14:14'),
  ('2027-01-12', 12, 11, 'Êxodo 21 a 27', 'E que eles me façam um santuário, para que eu arme minha tenda no meio deles.', 'Êxodo 25:8'),
  ('2027-01-13', 13, 12, 'Êxodo 28 a 34', 'Ele disse: “A minha presença irá com você, e eu lhe darei descanso.”', 'Êxodo 33:14'),
  ('2027-01-14', 14, 13, 'Êxodo 35 a 40; Levítico 1', 'Então a nuvem cobriu a Tenda do Encontro, e a glória do Senhor encheu o tabernáculo.', 'Êxodo 40:34'),
  ('2027-01-15', 15, 14, 'Levítico 2 a 8', 'O fogo será mantido aceso no altar continuamente; não se apagará.', 'Levítico 6:13'),
  ('2027-01-16', 16, 15, 'Levítico 9 a 15', 'Pois eu sou o Senhor, que os fiz subir da terra do Egito, para ser o Deus de vocês. Portanto, vocês serão santos, pois eu sou santo.', 'Levítico 11:45'),
  ('2027-01-17', 17, 16, 'Levítico 16 a 22', 'Você não se vingará, nem guardará rancor contra os filhos do seu povo; mas você amará o seu próximo como a si mesmo. Eu sou o Senhor.', 'Levítico 19:18'),
  ('2027-01-18', 18, 17, 'Levítico 23 a 27; Números 1', 'Andarei entre vocês, e serei o seu Deus, e vocês serão o meu povo.', 'Levítico 26:12'),
  ('2027-01-19', 19, 18, 'Números 2 a 8', 'O Senhor te abençoe e te guarde. O Senhor faça resplandecer o seu rosto sobre ti, e tenha misericórdia de ti. O Senhor levante o seu rosto sobre ti, e te dê a paz.', 'Números 6:24-26'),
  ('2027-01-20', 20, 19, 'Números 9 a 15', 'Sempre que a nuvem se erguia de sobre a Tenda, depois disso os filhos de Israel partiam; e no lugar onde a nuvem parava, ali os filhos de Israel acampavam.', 'Números 9:17'),
  ('2027-01-21', 21, 20, 'Números 16 a 22', 'O Senhor disse a Moisés: “Faça uma serpente venenosa e coloque-a sobre uma haste. Acontecerá que todo aquele que for mordido, quando olhar para ela, viverá.”', 'Números 21:8'),
  ('2027-01-22', 22, 21, 'Números 23 a 29', 'Deus não é homem, para que minta, nem filho do homem, para que se arrependa. Porventura ele disse, e não o fará? Ou falou, e não o cumprirá?', 'Números 23:19'),
  ('2027-01-23', 23, 22, 'Números 30 a 36', 'Mas se vocês não fizerem assim, eis que terão pecado contra o Senhor; e estejam certos de que o seu pecado os alcançará.', 'Números 32:23'),
  ('2027-01-24', 24, null, null, null, null),
  ('2027-01-25', 25, 23, 'Deuteronômio 1 a 6', 'Ouça, ó Israel: O Senhor é o nosso Deus. O Senhor é único. Você amará o Senhor, seu Deus, de todo o seu coração, de toda a sua alma e de todas as suas forças.', 'Deuteronômio 6:4-5'),
  ('2027-01-26', 26, 24, 'Deuteronômio 7 a 13', 'Ele o humilhou, deixou que passasse fome e o alimentou com o maná, que você não conhecia, nem os seus antepassados conheciam, para lhe ensinar que o homem não vive apenas de pão, mas o homem vive de toda palavra que procede da boca do Senhor.', 'Deuteronômio 8:3'),
  ('2027-01-27', 27, 25, 'Deuteronômio 14 a 20', 'O Senhor, o seu Deus, levantará para você um profeta do meio de você, dos seus irmãos, semelhante a mim. A ele você ouvirá.', 'Deuteronômio 18:15'),
  ('2027-01-28', 28, 26, 'Deuteronômio 21 a 27', 'O Senhor declarou hoje que você é um povo para a sua própria possessão, como ele lhe prometeu, e que você deve guardar todos os seus mandamentos.', 'Deuteronômio 26:18'),
  ('2027-01-29', 29, 27, 'Deuteronômio 28 a 34', 'O Senhor mesmo é quem vai adiante de você. Ele estará com você. Ele não o deixará nem o abandonará. Não tenha medo. Não desanime.', 'Deuteronômio 31:8'),
  ('2027-01-30', 30, 28, 'Josué 1 a 6', 'Eu não lhe ordenei? Seja forte e corajoso. Não tenha medo. Não se apavore, pois o Senhor, seu Deus, está com você por onde quer que você andar.', 'Josué 1:9'),
  ('2027-01-31', 31, 29, 'Josué 7 a 12', 'Não houve dia como aquele, nem antes nem depois, em que o Senhor ouvisse a voz de um homem; pois o Senhor lutava por Israel.', 'Josué 10:14'),
  ('2027-02-01', 32, 30, 'Josué 13 a 18', 'Agora, portanto, dê-me esta região montanhosa, da qual o Senhor falou naquele dia; pois você ouviu naquele dia como os anaquins estavam lá, e cidades grandes e fortificadas. Pode ser que o Senhor esteja comigo, e eu os expulsarei, como o Senhor disse.', 'Josué 14:12'),
  ('2027-02-02', 33, 31, 'Josué 19 a 24', 'Se parece mal a vocês servir ao Senhor, escolham hoje a quem vão servir; se aos deuses aos quais os seus antepassados serviram além do Rio, ou aos deuses dos amorreus, em cuja terra vocês habitam; mas eu e a minha casa serviremos ao Senhor.', 'Josué 24:15'),
  ('2027-02-03', 34, 32, 'Juízes 1 a 6', 'O anjo do Senhor apareceu a ele e lhe disse: “O Senhor está com você, poderoso guerreiro!”', 'Juízes 6:12'),
  ('2027-02-04', 35, 33, 'Juízes 7 a 12', 'O Senhor disse a Gideão: “Eu os salvarei por meio dos trezentos homens que lamberam a água e entregarei os midianitas nas suas mãos. Que todos os outros vão embora, cada um para o seu lugar.”', 'Juízes 7:7'),
  ('2027-02-05', 36, 34, 'Juízes 13 a 18', 'Sansão clamou ao Senhor e disse: “Senhor Deus, lembra-te de mim, por favor, e fortalece-me, por favor, só mais esta vez, ó Deus, para que eu me vingue de uma só vez dos filisteus por causa dos meus dois olhos.”', 'Juízes 16:28'),
  ('2027-02-06', 37, 35, 'Juízes 19 a 21; Rute 1 a 4', 'Rute respondeu: Não me insista para deixá-la, nem para que eu pare de segui-la, pois aonde quer que você for, eu irei; e onde quer que você ficar, eu ficarei. O seu povo será o meu povo, e o seu Deus o meu Deus.', 'Rute 1:16'),
  ('2027-02-07', 38, null, null, null, null),
  ('2027-02-08', 39, 36, '1 Samuel 1 a 6', 'O Senhor veio, ficou ali e chamou como das outras vezes: “Samuel! Samuel!” Então Samuel respondeu: “Fala, porque o teu servo ouve.”', '1 Samuel 3:10'),
  ('2027-02-09', 40, 37, '1 Samuel 7 a 13', 'Somente temam ao Senhor, e sirvam-no com fidelidade de todo o coração; pois considerem as grandes coisas que ele fez por vocês.', '1 Samuel 12:24'),
  ('2027-02-10', 41, 38, '1 Samuel 14 a 20', 'Mas o Senhor disse a Samuel: “Não olhe para a sua aparência, nem para a sua grande altura, pois eu o rejeitei; porque não vejo como o homem vê. O homem olha para a aparência exterior, mas o Senhor olha para o coração.”', '1 Samuel 16:7'),
  ('2027-02-11', 42, 39, '1 Samuel 21 a 27', 'O Senhor recompensará cada um segundo sua justiça e sua fidelidade, pois hoje o Senhor o entregou em minhas mãos, mas eu não quis estender a mão contra o ungido do Senhor.', '1 Samuel 26:23'),
  ('2027-02-12', 43, 40, '1 Samuel 28 a 31; 2 Samuel 1 a 4', 'Agora, que o Senhor demonstre amor leal e fidelidade a vocês. Eu também os recompensarei por esta bondade, porque vocês fizeram isso.', '2 Samuel 2:6'),
  ('2027-02-13', 44, 41, '2 Samuel 5 a 10', 'Portanto, tu és grande, Senhor Deus. Pois não há ninguém como tu, nem há qualquer Deus além de ti, segundo tudo o que ouvimos com os nossos ouvidos.', '2 Samuel 7:22'),
  ('2027-02-14', 45, 42, '2 Samuel 11 a 17', 'Davi disse a Natã: Pequei contra o Senhor. Natã respondeu a Davi: O Senhor também perdoou o seu pecado. Você não morrerá.', '2 Samuel 12:13'),
  ('2027-02-15', 46, 43, '2 Samuel 18 a 24', 'Quanto a Deus, o seu caminho é perfeito. A palavra do Senhor é provada. Ele é um escudo para todos os que nele se refugiam.', '2 Samuel 22:31'),
  ('2027-02-16', 47, 44, '1 Reis 1 a 6', 'Dê, portanto, ao seu servo um coração com entendimento para julgar o seu povo, para que eu possa discernir entre o bem e o mal; pois quem é capaz de julgar este seu grande povo?', '1 Reis 3:9'),
  ('2027-02-17', 48, 45, '1 Reis 7 a 12', 'E disse: Ó Senhor, Deus de Israel, não há Deus como tu, nos céus em cima, nem na terra embaixo; que guardas a aliança e a misericórdia para com os teus servos que andam diante de ti de todo o coração.', '1 Reis 8:23'),
  ('2027-02-18', 49, 46, '1 Reis 13 a 18', 'Elias se aproximou de todo o povo e disse: “Até quando vocês vacilarão entre os dois lados? Se o Senhor é Deus, sigam-no; mas se é Baal, então sigam-no.” O povo não disse uma só palavra.', '1 Reis 18:21'),
  ('2027-02-19', 50, 47, '1 Reis 19 a 22; 2 Reis 1', 'Depois do terremoto passou um fogo; mas o Senhor não estava no fogo. Depois do fogo, houve uma voz mansa e delicada.', '1 Reis 19:12'),
  ('2027-02-20', 51, 48, '2 Reis 2 a 7', 'Ele respondeu: “Não tenha medo, pois os que estão conosco são mais do que os que estão com eles.”', '2 Reis 6:16'),
  ('2027-02-21', 52, null, null, null, null),
  ('2027-02-22', 53, 49, '2 Reis 8 a 13', 'Mas o Senhor foi gracioso para com eles, teve compaixão deles e os favoreceu por causa da sua aliança com Abraão, Isaque e Jacó, e não quis destruí-los, e não os lançou da sua presença até então.', '2 Reis 13:23'),
  ('2027-02-23', 54, 50, '2 Reis 14 a 20', 'Volte e diga a Ezequias, o príncipe do meu povo: Assim diz o Senhor, o Deus de Davi, seu pai: Ouvi a sua oração e vi as suas lágrimas. Eis que eu o curarei. No terceiro dia, você subirá à casa do Senhor.', '2 Reis 20:5'),
  ('2027-02-24', 55, 51, '2 Reis 21 a 25', 'Não houve rei semelhante a ele antes dele, que se voltasse para o Senhor com todo o seu coração, e com toda a sua alma, e com toda a sua força, de acordo com toda a lei de Moisés; e não houve nenhum semelhante a ele que tenha surgido depois dele.', '2 Reis 23:25'),
  ('2027-02-25', 56, 52, '1 Crônicas 1 a 5', 'Jabez clamou ao Deus de Israel, dizendo: “Ah, se tu me abençoasses de fato, e ampliasses o meu território! Que a tua mão esteja comigo, e que me guardes do mal, para que eu não cause dor!” Deus lhe concedeu o que ele pediu.', '1 Crônicas 4:10'),
  ('2027-02-26', 57, 53, '1 Crônicas 6 a 10', 'Mas Arão e seus filhos ofereciam sacrifícios no altar do holocausto e no altar do incenso, para toda a obra do lugar santíssimo, e para fazer expiação por Israel, de acordo com tudo o que Moisés, o servo de Deus, havia ordenado.', '1 Crônicas 6:49'),
  ('2027-02-27', 58, 54, '1 Crônicas 11 a 16', 'Deem graças ao Senhor, porque ele é bom, porque a sua misericórdia dura para sempre.', '1 Crônicas 16:34'),
  ('2027-02-28', 59, 55, '1 Crônicas 17 a 23', 'Senhor, não há ninguém como você, nem há Deus além de você, conforme tudo o que ouvimos com os nossos ouvidos.', '1 Crônicas 17:20'),
  ('2027-03-01', 60, 56, '1 Crônicas 24 a 29; 2 Crônicas 1', 'Você, meu filho Salomão, conheça o Deus de seu pai, e sirva-o com um coração íntegro e com uma mente disposta; pois o Senhor sonda todos os corações, e entende todas as intenções dos pensamentos. Se você o buscar, ele será achado por você; mas se você o abandonar, ele o rejeitará para sempre.', '1 Crônicas 28:9'),
  ('2027-03-02', 61, 57, '2 Crônicas 2 a 8', 'Se o meu povo, que se chama pelo meu nome, se humilhar, orar, buscar a minha face e se desviar dos seus maus caminhos, então eu ouvirei dos céus, perdoarei o seu pecado e sararei a sua terra.', '2 Crônicas 7:14'),
  ('2027-03-03', 62, 58, '2 Crônicas 9 a 15', 'Mas sejam fortes! Não deixem suas mãos enfraquecerem, pois o trabalho de vocês será recompensado.', '2 Crônicas 15:7'),
  ('2027-03-04', 63, 59, '2 Crônicas 16 a 22', 'Nosso Deus, tu não os julgarás? Pois não temos força contra esta grande multidão que vem contra nós. Não sabemos o que fazer, mas os nossos olhos estão postos em ti.', '2 Crônicas 20:12'),
  ('2027-03-05', 64, 60, '2 Crônicas 23 a 29', 'Ele se dispôs a buscar a Deus nos dias de Zacarias, que tinha entendimento na visão de Deus; e enquanto ele buscou o Senhor, Deus o fez prosperar.', '2 Crônicas 26:5'),
  ('2027-03-06', 65, 61, '2 Crônicas 30 a 36', 'Pois, se vocês se voltarem novamente para o Senhor, seus irmãos e seus filhos encontrarão compaixão junto àqueles que os levaram cativos, e voltarão a esta terra; porque o Senhor, seu Deus, é bondoso e misericordioso, e não desviará o seu rosto de vocês, se vocês se voltarem para ele.', '2 Crônicas 30:9'),
  ('2027-03-07', 66, null, null, null, null),
  ('2027-03-08', 67, 62, 'Esdras 1 a 6', 'Eles cantavam uns para os outros, louvando e dando graças ao Senhor: “Porque ele é bom, porque a sua misericórdia dura para sempre sobre Israel.” Todo o povo gritou com grande brado, quando louvaram ao Senhor, porque os alicerces da casa do Senhor haviam sido lançados.', 'Esdras 3:11'),
  ('2027-03-09', 68, 63, 'Esdras 7 a 10', 'Pois Esdras tinha disposto o seu coração para buscar a lei do Senhor, para cumpri-la e para ensinar os estatutos e as ordenanças em Israel.', 'Esdras 7:10'),
  ('2027-03-10', 69, 64, 'Neemias 1 a 6', 'Eu lhes enviei mensageiros, dizendo: “Estou realizando uma grande obra, de modo que não posso descer. Por que a obra pararia enquanto eu a deixo e desço até vocês?”', 'Neemias 6:3'),
  ('2027-03-11', 70, 65, 'Neemias 7 a 13', 'Então ele lhes disse: “Vão. Comam as carnes gordas, bebam as bebidas doces e enviem porções àqueles para quem nada está preparado, pois hoje é dia santo para o nosso Senhor. Não se entristeçam, pois a alegria do Senhor é a força de vocês.”', 'Neemias 8:10'),
  ('2027-03-12', 71, 66, 'Ester 1 a 10', 'Pois, se você ficar calada agora, alívio e livramento virão para os judeus de outro lugar, mas você e a casa de seu pai perecerão. E quem sabe se não foi para um momento como este que você chegou ao reino?', 'Ester 4:14'),
  ('2027-03-13', 72, 67, 'Jó 1 a 7', 'Ele disse: “Nu saí do ventre de minha mãe, e nu retornarei para lá. O Senhor deu, e o Senhor tomou. Bendito seja o nome do Senhor.”', 'Jó 1:21'),
  ('2027-03-14', 73, 68, 'Jó 8 a 14', 'Eis que ele me matará. Eu não tenho esperança. Mesmo assim, defenderei os meus caminhos diante dele.', 'Jó 13:15'),
  ('2027-03-15', 74, 69, 'Jó 15 a 21', 'Mas quanto a mim, eu sei que o meu Redentor vive. E no fim, ele se levantará sobre a terra.', 'Jó 19:25'),
  ('2027-03-16', 75, 70, 'Jó 22 a 28', 'Mas ele conhece o caminho que eu tomo. Quando ele me provar, sairei como o ouro.', 'Jó 23:10'),
  ('2027-03-17', 76, 71, 'Jó 29 a 35', 'O Espírito de Deus me fez, e o sopro do Todo-Poderoso me dá vida.', 'Jó 33:4'),
  ('2027-03-18', 77, 72, 'Jó 36 a 42', 'Eu tinha ouvido falar do Senhor apenas por ouvir dizer, mas agora os meus olhos o veem.', 'Jó 42:5'),
  ('2027-03-19', 78, 73, 'Salmos 1 a 7', 'Bem-aventurado é o homem que não anda no conselho dos ímpios, nem se detém no caminho dos pecadores, nem se assenta na roda dos escarnecedores; mas o seu prazer está na lei do Senhor. Na sua lei ele medita de dia e de noite.', 'Salmo 1:1-2'),
  ('2027-03-20', 79, 74, 'Salmos 8 a 14', 'O que é o homem, para que o Senhor pense nele? E o que é o filho do homem, para que o Senhor cuide dele?', 'Salmo 8:4'),
  ('2027-03-21', 80, null, null, null, null),
  ('2027-03-22', 81, 75, 'Salmos 15 a 21', 'Os céus declaram a glória de Deus. O firmamento anuncia a obra das suas mãos.', 'Salmo 19:1'),
  ('2027-03-23', 82, 76, 'Salmos 22 a 28', 'O Senhor é o meu pastor; nada me faltará.', 'Salmo 23:1'),
  ('2027-03-24', 83, 77, 'Salmos 29 a 35', 'Oh, provem e vejam que o Senhor é bom. Bem-aventurado é o homem que nele se refugia.', 'Salmo 34:8'),
  ('2027-03-25', 84, 78, 'Salmos 36 a 42', 'Assim como a corça suspira pelas correntes de água, assim a minha alma suspira por ti, ó Deus.', 'Salmo 42:1'),
  ('2027-03-26', 85, 79, 'Salmos 43 a 49', 'Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia.', 'Salmo 46:1'),
  ('2027-03-27', 86, 80, 'Salmos 50 a 56', 'Cria em mim um coração puro, ó Deus. Renova dentro de mim um espírito reto.', 'Salmo 51:10'),
  ('2027-03-28', 87, 81, 'Salmos 57 a 63', 'Ó Deus, tu és o meu Deus. Eu te buscarei intensamente. A minha alma tem sede de ti. A minha carne anseia por ti, em uma terra seca e exausta, onde não há água.', 'Salmo 63:1'),
  ('2027-03-29', 88, 82, 'Salmos 64 a 70', 'Bendito seja o Senhor, que diariamente leva as nossas cargas, o Deus que é a nossa salvação.', 'Salmo 68:19'),
  ('2027-03-30', 89, 83, 'Salmos 71 a 77', 'A minha carne e o meu coração desfalecem, mas Deus é a força do meu coração e a minha porção para sempre.', 'Salmo 73:26'),
  ('2027-03-31', 90, 84, 'Salmos 78 a 84', 'Pois um dia nos seus átrios é melhor do que mil. Prefiro ser porteiro na casa do meu Deus, do que habitar nas tendas da impiedade.', 'Salmo 84:10'),
  ('2027-04-01', 91, 85, 'Salmos 85 a 91', 'Aquele que habita no esconderijo do Altíssimo descansará à sombra do Todo-Poderoso. Direi do Senhor: “Ele é o meu refúgio e a minha fortaleza; o meu Deus, em quem confio.”', 'Salmo 91:1-2'),
  ('2027-04-02', 92, 86, 'Salmos 92 a 98', 'Oh, venham, adoremos e prostremo-nos. Ajoelhemo-nos diante do Senhor, o nosso Criador.', 'Salmo 95:6'),
  ('2027-04-03', 93, 87, 'Salmos 99 a 105', 'Louve ao Senhor, minha alma, e não se esqueça de nenhum de seus benefícios.', 'Salmo 103:2'),
  ('2027-04-04', 94, null, null, null, null),
  ('2027-04-05', 95, 88, 'Salmos 106 a 112', 'Deem graças ao Senhor, porque ele é bom, porque o seu amor leal dura para sempre.', 'Salmo 107:1'),
  ('2027-04-06', 96, 89, 'Salmos 113 a 119', 'A tua palavra é lâmpada para os meus pés, e luz para o meu caminho.', 'Salmo 119:105'),
  ('2027-04-07', 97, 90, 'Salmos 120 a 150', 'Levantarei os meus olhos para os montes. De onde vem o meu socorro? O meu socorro vem do Senhor, que fez o céu e a terra.', 'Salmo 121:1-2'),
  ('2027-04-08', 98, 91, 'Provérbios 1 a 7', 'Confie no Senhor de todo o seu coração, e não se apoie no seu próprio entendimento. Reconheça-o em todos os seus caminhos, e ele endireitará as suas veredas.', 'Provérbios 3:5-6'),
  ('2027-04-09', 99, 92, 'Provérbios 8 a 14', 'O temor do Senhor é o princípio da sabedoria. O conhecimento do Santo é o entendimento.', 'Provérbios 9:10'),
  ('2027-04-10', 100, 93, 'Provérbios 15 a 21', 'O nome do Senhor é uma torre forte: os justos correm para ele e estão seguros.', 'Provérbios 18:10'),
  ('2027-04-11', 101, 94, 'Provérbios 22 a 28', 'Ensine a criança no caminho em que deve andar, e, ainda quando for velho, não se desviará dele.', 'Provérbios 22:6'),
  ('2027-04-12', 102, 95, 'Provérbios 29 a 31; Eclesiastes 1 a 3', 'Para tudo há uma época, e um tempo para todo propósito debaixo do céu.', 'Eclesiastes 3:1'),
  ('2027-04-13', 103, 96, 'Eclesiastes 4 a 12; Cântico dos Cânticos 1 a 8', 'Este é o fim da questão. Tudo já foi ouvido. Tema a Deus e guarde os seus mandamentos; pois este é todo o dever do homem.', 'Eclesiastes 12:13'),
  ('2027-04-14', 104, 97, 'Isaías 1 a 6', 'Eu ouvi a voz do Senhor, dizendo: “A quem enviarei, e quem irá por nós?” Então eu disse: “Eis-me aqui. Envie-me!”', 'Isaías 6:8'),
  ('2027-04-15', 105, 98, 'Isaías 7 a 13', 'Pois um menino nos nasceu. Um filho nos foi dado; e o governo estará sobre os seus ombros. O seu nome será chamado Maravilhoso Conselheiro, Deus Forte, Pai da Eternidade, Príncipe da Paz.', 'Isaías 9:6'),
  ('2027-04-16', 106, 99, 'Isaías 14 a 20', 'Pois o Senhor dos Exércitos planejou, e quem poderá impedi-lo? A sua mão está estendida, e quem poderá fazê-la recuar?', 'Isaías 14:27'),
  ('2027-04-17', 107, 100, 'Isaías 21 a 27', 'Você guardará em perfeita paz aquele cuja mente é firme, porque ele confia em você.', 'Isaías 26:3'),
  ('2027-04-18', 108, null, null, null, null),
  ('2027-04-19', 109, 101, 'Isaías 28 a 34', 'Pois assim diz o Senhor Deus, o Santo de Israel: “No retorno e no descanso vocês serão salvos. A sua força estará na quietude e na confiança.” Mas vocês recusaram.', 'Isaías 30:15'),
  ('2027-04-20', 110, 102, 'Isaías 35 a 41', 'Mas aqueles que esperam no Senhor renovarão as suas forças. Eles subirão com asas como águias. Eles correrão, e não se cansarão. Eles caminharão, e não desfalecerão.', 'Isaías 40:31'),
  ('2027-04-21', 111, 103, 'Isaías 42 a 48', 'Quando você passar pelas águas, eu estarei com você, e pelos rios, eles não o submergirão. Quando você andar pelo fogo, não se queimará, e a chama não o abrasará.', 'Isaías 43:2'),
  ('2027-04-22', 112, 104, 'Isaías 49 a 55', 'Mas ele foi traspassado por nossas transgressões. Ele foi esmagado por nossas iniquidades. O castigo que nos trouxe a paz estava sobre ele; e pelas suas feridas fomos curados.', 'Isaías 53:5'),
  ('2027-04-23', 113, 105, 'Isaías 56 a 62', 'Levante-se, resplandeça; porque a sua luz chegou, e a glória do Senhor raiou sobre você!', 'Isaías 60:1'),
  ('2027-04-24', 114, 106, 'Isaías 63 a 66; Jeremias 1 a 3', 'Antes que eu o formasse no ventre, eu o conheci. Antes que você nascesse, eu o santifiquei. Eu o designei profeta às nações.', 'Jeremias 1:5'),
  ('2027-04-25', 115, 107, 'Jeremias 4 a 10', 'Mas aquele que se gloriar, glorie-se nisto: que tem entendimento e me conhece, que eu sou o Senhor, que exerço bondade, justiça e retidão na terra, pois destas coisas eu me agrado, diz o Senhor.', 'Jeremias 9:24'),
  ('2027-04-26', 116, 108, 'Jeremias 11 a 17', 'Bendito é o homem que confia no Senhor, e cuja confiança está no Senhor.', 'Jeremias 17:7'),
  ('2027-04-27', 117, 109, 'Jeremias 18 a 24', 'Casa de Israel, não posso eu fazer com vocês como este oleiro? diz o Senhor. Eis que, como o barro na mão do oleiro, assim são vocês na minha mão, casa de Israel.', 'Jeremias 18:6'),
  ('2027-04-28', 118, 110, 'Jeremias 25 a 31', 'Pois eu sei os pensamentos que tenho a respeito de vocês, diz o Senhor, pensamentos de paz, e não de mal, para dar a vocês esperança e um futuro.', 'Jeremias 29:11'),
  ('2027-04-29', 119, 111, 'Jeremias 32 a 38', 'Clame a mim, e eu lhe responderei, e lhe mostrarei coisas grandes e insondáveis, que você não conhece.', 'Jeremias 33:3'),
  ('2027-04-30', 120, 112, 'Jeremias 39 a 45', 'Seja ela boa ou seja ela má, nós obedeceremos à voz do Senhor, o nosso Deus, a quem nós o enviamos; para que tudo vá bem conosco, quando obedecermos à voz do Senhor, o nosso Deus.', 'Jeremias 42:6'),
  ('2027-05-01', 121, 113, 'Jeremias 46 a 52', 'O Redentor deles é forte. O Senhor dos Exércitos é o seu nome. Ele defenderá vigorosamente a causa deles, para que possa dar descanso à terra, e perturbar os habitantes da Babilônia.', 'Jeremias 50:34'),
  ('2027-05-02', 122, null, null, null, null),
  ('2027-05-03', 123, 114, 'Lamentações 1 a 5', 'É por causa das bondades do Senhor que não somos consumidos, porque as suas misericórdias não falham. Elas se renovam a cada manhã. Grande é a sua fidelidade.', 'Lamentações 3:22-23'),
  ('2027-05-04', 124, 115, 'Ezequiel 1 a 7', 'Filho do homem, eu o constituí como sentinela para a casa de Israel. Portanto, ouça a palavra da minha boca, e advirta-os da minha parte.', 'Ezequiel 3:17'),
  ('2027-05-05', 125, 116, 'Ezequiel 8 a 14', 'Eu lhes darei um só coração, e colocarei um novo espírito dentro deles. Tirarei da sua carne o coração de pedra, e lhes darei um coração de carne.', 'Ezequiel 11:19'),
  ('2027-05-06', 126, 117, 'Ezequiel 15 a 21', 'Pois eu não tenho prazer na morte daquele que morre, diz o Senhor Deus. Portanto, convertam-se, e vivam!', 'Ezequiel 18:32'),
  ('2027-05-07', 127, 118, 'Ezequiel 22 a 28', 'Eu busquei um homem entre eles que construísse o muro e se colocasse na brecha perante mim em favor da terra, para que eu não a destruísse; mas não encontrei ninguém.', 'Ezequiel 22:30'),
  ('2027-05-08', 128, 119, 'Ezequiel 29 a 35', 'Pois assim diz o Senhor Deus: Eis que eu mesmo, sim, eu, procurarei as minhas ovelhas e as buscarei.', 'Ezequiel 34:11'),
  ('2027-05-09', 129, 120, 'Ezequiel 36 a 42', 'Também lhes darei um coração novo e porei um espírito novo dentro de vocês. Tirarei da sua carne o coração de pedra e lhes darei um coração de carne.', 'Ezequiel 36:26'),
  ('2027-05-10', 130, 121, 'Ezequiel 43 a 48', 'Acontecerá que toda criatura vivente que fervilha, em todo lugar aonde os rios chegarem, viverá. Então haverá uma grandíssima multidão de peixes; pois estas águas chegaram lá, e as águas do mar serão curadas, e tudo viverá por onde quer que o rio chegue.', 'Ezequiel 47:9'),
  ('2027-05-11', 131, 122, 'Daniel 1 a 6', 'Se isso acontecer, o nosso Deus, a quem servimos, é capaz de nos livrar da fornalha de fogo ardente; e ele nos livrará da sua mão, ó rei.', 'Daniel 3:17'),
  ('2027-05-12', 132, 123, 'Daniel 7 a 12', 'Os que são sábios brilharão como o resplendor do firmamento. Os que conduzem muitos à justiça brilharão como as estrelas para todo o sempre.', 'Daniel 12:3'),
  ('2027-05-13', 133, 124, 'Oseias 1 a 7', 'Reconheçamos o Senhor. Prossigamos em conhecer o Senhor. Tão certo como o nascer do sol, o Senhor aparecerá. Ele virá a nós como a chuva, como a chuva de primavera que rega a terra.', 'Oseias 6:3'),
  ('2027-05-14', 134, 125, 'Oseias 8 a 14', 'Eu curarei a sua rebeldia. Eu os amarei livremente; pois a minha ira se afastou deles.', 'Oseias 14:4'),
  ('2027-05-15', 135, 126, 'Joel 1 a 3; Amós 1 a 6', 'Acontecerá depois disso, que derramarei o meu Espírito sobre toda a carne; e os seus filhos e as suas filhas profetizarão. Os seus velhos sonharão sonhos. Os seus jovens terão visões.', 'Joel 2:28'),
  ('2027-05-16', 136, null, null, null, null),
  ('2027-05-17', 137, 127, 'Amós 7 a 9; Obadias', 'Trarei o meu povo Israel de volta do cativeiro, e eles reconstruirão as cidades em ruínas, e as habitarão; e plantarão vinhas, e beberão do seu vinho. Também farão jardins, e comerão do seu fruto.', 'Amós 9:14'),
  ('2027-05-18', 138, 128, 'Jonas 1 a 4; Miqueias 1 a 6', 'Mas eu sacrificarei a ti com voz de ação de graças. Pagarei o que votei. A salvação pertence ao Senhor.', 'Jonas 2:9'),
  ('2027-05-19', 139, 129, 'Miqueias 7; Naum 1 a 3; Habacuque 1 a 3', 'Pois ainda que a figueira não floresça, nem haja fruto nas videiras, o trabalho da oliveira falhe, os campos não produzam alimento, os rebanhos sejam cortados do aprisco, e não haja gado nos currais, ainda assim eu me alegrarei no Senhor. Eu exultarei no Deus da minha salvação!', 'Habacuque 3:17-18'),
  ('2027-05-20', 140, 130, 'Sofonias 1 a 3; Ageu 1 a 2; Zacarias 1 a 6', 'Então ele me respondeu e falou, dizendo: Esta é a palavra do Senhor a Zorobabel, dizendo: Não por força, nem por poder, mas pelo meu Espírito, diz o Senhor dos Exércitos.', 'Zacarias 4:6'),
  ('2027-05-21', 141, 131, 'Zacarias 7 a 14', 'Alegre-se muito, filha de Sião! Grite de alegria, filha de Jerusalém! Eis que o seu Rei vem a você! Ele é justo, e traz a salvação; humilde, e montado em um jumento, sim, em um jumentinho, cria de jumenta.', 'Zacarias 9:9'),
  ('2027-05-22', 142, 132, 'Malaquias 1 a 4; Mateus 1 a 5', 'Vocês são a luz do mundo. Não se pode esconder uma cidade situada sobre um monte.', 'Mateus 5:14'),
  ('2027-05-23', 143, 133, 'Mateus 6 a 12', 'Mas busquem primeiro o Reino de Deus e a sua justiça, e todas essas coisas lhes serão acrescentadas.', 'Mateus 6:33'),
  ('2027-05-24', 144, 134, 'Mateus 13 a 19', 'Simão Pedro respondeu: “Tu és o Cristo, o Filho do Deus vivo.”', 'Mateus 16:16'),
  ('2027-05-25', 145, 135, 'Mateus 20 a 28', 'Vão e façam discípulos de todas as nações, batizando-os em nome do Pai e do Filho e do Espírito Santo, ensinando-os a guardar todas as coisas que eu lhes ordenei. Eis que estou com vocês sempre, até o fim dos tempos. Amém.', 'Mateus 28:19-20'),
  ('2027-05-26', 146, 136, 'Marcos 1 a 7', 'E dizendo: “O tempo está cumprido, e o Reino de Deus está próximo! Arrependam-se e creiam no evangelho.”', 'Marcos 1:15'),
  ('2027-05-27', 147, 137, 'Marcos 8 a 14', 'Pois o próprio Filho do Homem não veio para ser servido, mas para servir e dar a sua vida como resgate por muitos.', 'Marcos 10:45'),
  ('2027-05-28', 148, 138, 'Marcos 15 a 16; Lucas 1 a 3', 'O anjo lhes disse: Não tenham medo, pois eis que lhes trago uma boa notícia de grande alegria, que será para todo o povo. Pois hoje lhes nasceu, na cidade de Davi, um Salvador, que é Cristo o Senhor.', 'Lucas 2:10-11'),
  ('2027-05-29', 149, 139, 'Lucas 4 a 10', 'Ele disse a todos: Se alguém deseja vir após mim, negue-se a si mesmo, tome a sua cruz, e siga-me.', 'Lucas 9:23'),
  ('2027-05-30', 150, null, null, null, null),
  ('2027-05-31', 151, 140, 'Lucas 11 a 17', 'Ele se levantou e foi para seu pai. Mas, estando ele ainda longe, seu pai o viu e, movido de compaixão, correu, lançou-se ao seu pescoço e o beijou.', 'Lucas 15:20'),
  ('2027-06-01', 152, 141, 'Lucas 18 a 24', 'Ele não está aqui, mas ressuscitou. Lembrem-se do que ele lhes disse quando ainda estava na Galileia.', 'Lucas 24:6'),
  ('2027-06-02', 153, 142, 'João 1 a 7', 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.', 'João 3:16'),
  ('2027-06-03', 154, 143, 'João 8 a 14', 'Jesus lhe disse: Eu sou o caminho, a verdade e a vida. Ninguém vem ao Pai, a não ser por mim.', 'João 14:6'),
  ('2027-06-04', 155, 144, 'João 15 a 21', 'Mas estes foram escritos para que vocês creiam que Jesus é o Cristo, o Filho de Deus, e para que, crendo, tenham vida em seu nome.', 'João 20:31'),
  ('2027-06-05', 156, 145, 'Atos 1 a 7', 'Mas vocês receberão poder quando o Espírito Santo descer sobre vocês. E serão minhas testemunhas em Jerusalém, em toda a Judeia e Samaria, e até os confins da terra.', 'Atos 1:8'),
  ('2027-06-06', 157, 146, 'Atos 8 a 14', 'Mas o Senhor lhe disse: Vá, pois ele é para mim um instrumento escolhido para levar o meu nome às nações, aos reis e aos filhos de Israel.', 'Atos 9:15'),
  ('2027-06-07', 158, 147, 'Atos 15 a 21', 'Eles disseram: “Creia no Senhor Jesus Cristo, e você será salvo, você e a sua casa.”', 'Atos 16:31'),
  ('2027-06-08', 159, 148, 'Atos 22 a 28', 'Pregando o Reino de Deus e ensinando as coisas a respeito do Senhor Jesus Cristo com toda a ousadia, sem impedimento.', 'Atos 28:31'),
  ('2027-06-09', 160, 149, 'Romanos 1 a 7', 'Mas Deus demonstra o seu próprio amor para conosco: enquanto ainda éramos pecadores, Cristo morreu por nós.', 'Romanos 5:8'),
  ('2027-06-10', 161, 150, 'Romanos 8 a 16', 'Pois estou convencido de que nem a morte, nem a vida, nem os anjos, nem os principados, nem as coisas presentes, nem as coisas futuras, nem os poderes, nem a altura, nem a profundidade, nem qualquer outra coisa criada poderá nos separar do amor de Deus, que está em Cristo Jesus, nosso Senhor.', 'Romanos 8:38-39'),
  ('2027-06-11', 162, 151, '1 Coríntios 1 a 7', 'Pois a palavra da cruz é loucura para os que estão perecendo, mas para nós, que estamos sendo salvos, é o poder de Deus.', '1 Coríntios 1:18'),
  ('2027-06-12', 163, 152, '1 Coríntios 8 a 16', 'Mas agora permanecem a fé, a esperança e o amor, estes três. O maior destes é o amor.', '1 Coríntios 13:13'),
  ('2027-06-13', 164, null, null, null, null),
  ('2027-06-14', 165, 153, '2 Coríntios 1 a 7', 'Portanto, se alguém está em Cristo, é uma nova criação. As coisas antigas já passaram. Eis que todas as coisas se tornaram novas.', '2 Coríntios 5:17'),
  ('2027-06-15', 166, 154, '2 Coríntios 8 a 13', 'Ele me disse: “A minha graça é suficiente para você, pois o meu poder se aperfeiçoa na fraqueza.” Portanto, de muito boa vontade me gloriarei ainda mais nas minhas fraquezas, para que o poder de Cristo repouse sobre mim.', '2 Coríntios 12:9'),
  ('2027-06-16', 167, 155, 'Gálatas 1 a 6; Efésios 1 a 6', 'Pois pela graça vocês foram salvos por meio da fé, e isso não vem de vocês; é dom de Deus, não de obras, para que ninguém se glorie.', 'Efésios 2:8-9'),
  ('2027-06-17', 168, 156, 'Filipenses 1 a 4; Colossenses 1 a 4; 1 Tessalonicenses 1 a 5', 'Posso todas as coisas por meio de Cristo que me fortalece.', 'Filipenses 4:13'),
  ('2027-06-18', 169, 157, '2 Tessalonicenses 1 a 3; 1 Timóteo 1 a 6; 2 Timóteo 1 a 4', 'Toda a Escritura é soprada por Deus e útil para o ensino, para a repreensão, para a correção e para a instrução na justiça.', '2 Timóteo 3:16'),
  ('2027-06-19', 170, 158, 'Tito 1 a 3; Filemom; Hebreus 1 a 4', 'Pois a palavra de Deus é viva e eficaz, mais afiada do que qualquer espada de dois gumes, penetrando até a divisão de alma e espírito, de juntas e medulas, e é capaz de discernir os pensamentos e intenções do coração.', 'Hebreus 4:12'),
  ('2027-06-20', 171, 159, 'Hebreus 5 a 10', 'Retenhamos firme a confissão da nossa esperança sem vacilar; pois aquele que prometeu é fiel.', 'Hebreus 10:23'),
  ('2027-06-21', 172, 160, 'Hebreus 11 a 13; Tiago 1 a 5', 'Portanto, nós também, visto que estamos rodeados por tão grande nuvem de testemunhas, deixemos de lado todo peso e o pecado que tão facilmente nos enreda, e corramos com perseverança a corrida que está diante de nós, olhando para Jesus, o autor e consumador da fé, o qual, por causa da alegria que estava diante dele, suportou a cruz, desprezando a vergonha, e assentou-se à direita do trono de Deus.', 'Hebreus 12:1-2'),
  ('2027-06-22', 173, 161, '1 Pedro 1 a 5; 2 Pedro 1 a 3', 'Mas vocês são raça eleita, sacerdócio real, nação santa, povo de propriedade exclusiva de Deus, para que proclamem as excelências daquele que os chamou das trevas para a sua maravilhosa luz.', '1 Pedro 2:9'),
  ('2027-06-23', 174, 162, '1 João 1 a 5; 2 João; 3 João; Judas', 'Nós o amamos, porque ele nos amou primeiro.', '1 João 4:19'),
  ('2027-06-24', 175, 163, 'Apocalipse 1 a 4', 'Eis que estou à porta e bato. Se alguém ouvir a minha voz e abrir a porta, eu entrarei em sua casa e cearei com ele, e ele comigo.', 'Apocalipse 3:20'),
  ('2027-06-25', 176, 164, 'Apocalipse 5 a 9', 'E eles cantavam um cântico novo, dizendo: Tu és digno de pegar o livro e de abrir os seus selos, pois foste morto, e com o teu sangue nos compraste para Deus de toda tribo, língua, povo e nação.', 'Apocalipse 5:9'),
  ('2027-06-26', 177, 165, 'Apocalipse 10 a 14', 'Eles o venceram pelo sangue do Cordeiro, e pela palavra do testemunho deles. Eles não amaram a sua própria vida, mesmo diante da morte.', 'Apocalipse 12:11'),
  ('2027-06-27', 178, null, null, null, null),
  ('2027-06-28', 179, 166, 'Apocalipse 15 a 18', 'Estes farão guerra contra o Cordeiro, e o Cordeiro os vencerá, pois ele é o Senhor dos senhores e o Rei dos reis; e os que estão com ele são chamados, eleitos e fiéis.', 'Apocalipse 17:14'),
  ('2027-06-29', 180, 167, 'Apocalipse 19 a 22', 'Ele enxugará dos seus olhos toda lágrima. Não haverá mais morte; nem haverá mais pranto, nem lamento, nem dor. As primeiras coisas já passaram.', 'Apocalipse 21:4')
on conflict (data) do nothing;

create or replace function public.disparar_jornada_grupo(p_vespera boolean default false)
returns void
language plpgsql
security definer
set search_path to 'public'
as $fn$
declare v_secret text;
begin
  -- Fora da temporada, nem chama o app.
  if (now() at time zone 'America/Sao_Paulo')::date not between date '2026-12-31' and date '2027-06-29' then
    return;
  end if;
  select decrypted_secret into v_secret
    from vault.decrypted_secrets where name = 'agenda_sync_secret';
  if v_secret is null then return; end if; -- ainda não configurado
  perform net.http_get(
    url := 'https://ekballo.escoladodiscipuloimw.com.br/api/cron/jornada-grupo?secret=' || v_secret
      || case when p_vespera then '&vespera=1' else '' end,
    timeout_milliseconds := 55000
  );
end;
$fn$;

revoke all on function public.disparar_jornada_grupo(boolean) from public, anon, authenticated;

select cron.unschedule(jobname) from cron.job
 where jobname in ('jornada-grupo-diario', 'jornada-grupo-vespera');

-- 08:00 a 09:55 UTC = 5h a 6h55 em São Paulo (sem horário de verão desde 2019).
select cron.schedule('jornada-grupo-diario', '*/5 8-9 * * *',
  'select public.disparar_jornada_grupo()');
-- 23:00 UTC = 20h em São Paulo.
select cron.schedule('jornada-grupo-vespera', '0 23 * * *',
  'select public.disparar_jornada_grupo(true)');
