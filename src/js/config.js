const FALAS_BALAO = [
  "feliz aniversario, mana!",
  "parece que mesmo depois de 4 anos eu nunca esqueci dessa data importante.",
  "já que eu nao to perto o bastante para comemorar da forma que eu gostaria, entao preparei um bolo pra você.",
  "espero que goste, e que esse dia de hoje seja incrivel pra você.\n\nfiz um cartão de aniversáio pra vc também, leia ele."
];

const MENSAGEM = {
  titulo: "Feliz Aniversário!",
  texto: "Ja faz bastante tempo desde que nos conhecemos, e mesmo que a minha memória tenha se deteriorado bastante com o tempo, existem coisas das quais eu nunca esqueci." +
        "\n\nEssa data é uma das grandes coisas que eu não esqueci, não tem como esquecer de alguém que marcou o início de uma das poucas das melhores fases da minha vida." +
        "\nVoce foi a minha companheira em muitos momentos da vida no passado, e mesmo que as coisas nao tenham terminado tao bem naquele tempo, isso ainda sim foi muito importante pra mim." +
        "\n\nA unica coisa que eu lamento, foi de ter passado tanto tempo longe de você, foram 4 anos realmente muito dificeis." +
        "\nMas agora cá estamos, e espero que dessa vez possamos compartilhar mais histórias mesmo que a gente se fale pouco por causa das nossas rotinas, mas é bom ter você aqui novamente." +
        "\n\nDe tudo que eu ouvi sobre você, você foi uma mulher verdadeiramente forte por enfrentar tudo que enfrentou sozinha, e eu lhe parabenizo por chegar até onde chegou com tantas lutas e histórias para contar. obrigado por tudo mana." +
        "\nE pode acreditar, que para oque você precisar, eu estarei aqui para ajudar no que puder." +
        "\n\nFeliz Aniversário" +
        "\n 🎂 🎂 🎂",
  assinatura: "~ gaah ♥"
};

const path = 'assets/';
const ASSETS = {
  bg: path + 'background.png',
  boyIdle: path + 'gaah_idle.png',
  boyWalk1: path + 'gaah_walk1.png',
  boyWalk2: path + 'gaah_walk2.png',
  boyNoCake: path + 'gaah_nocake.png',
  sisyBack: path + 'sisy-back.png',
  sisyLeft: path + 'sisy-side.png',
  sisyCake: path + 'sisy-cake.png'
};

const DISTANCIA_VIRAR = 0.25;
const DISTANCIA_ENTREGAR = 0.085;
const CHARS_PER_SECOND = 18;
const TEMPO_LEITURA_BALAO = 2.2;

document.getElementById('cardTitle').textContent = MENSAGEM.titulo;
document.getElementById('cardBody').textContent = MENSAGEM.texto;
document.getElementById('cardSignature').textContent = MENSAGEM.assinatura;
