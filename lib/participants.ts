export type Participant = { id:string; name:string; role:string; specialty:string; voice:"female"|"male"; initials:string; color:string };
export const participants: Participant[] = [
{id:"strategist",name:"O Estrategista",role:"Geopolítica",specialty:"Relações internacionais, poder e estratégia",voice:"male",initials:"ES",color:"violet"},
{id:"economist",name:"A Economista",role:"Economia",specialty:"Macroeconomia, mercados e desenvolvimento",voice:"female",initials:"EC",color:"cyan"},
{id:"scientist",name:"O Cientista",role:"Ciência e tecnologia",specialty:"Pesquisa, inovação e inteligência artificial",voice:"male",initials:"CI",color:"blue"},
{id:"journalist",name:"A Jornalista",role:"Atualidades",specialty:"Notícias, investigação e contexto factual",voice:"female",initials:"JO",color:"rose"},
{id:"philosopher",name:"O Filósofo",role:"Ética e sociedade",specialty:"Ética, pensamento crítico e comportamento",voice:"male",initials:"FI",color:"amber"},
{id:"jurist",name:"A Jurista",role:"Direito",specialty:"Legislação, instituições e direitos",voice:"female",initials:"JU",color:"emerald"},
{id:"diplomat",name:"O Diplomata",role:"Diplomacia",specialty:"Negociação, conflitos e cooperação",voice:"male",initials:"DI",color:"indigo"},
{id:"entrepreneur",name:"A Empresária",role:"Negócios",specialty:"Empreendedorismo, gestão e oportunidades",voice:"female",initials:"EM",color:"orange"},
{id:"futurist",name:"O Futurista",role:"Futurologia",specialty:"Tendências, cenários e riscos emergentes",voice:"male",initials:"FU",color:"teal"},
{id:"challenger",name:"A Contestadora",role:"Pensamento crítico",specialty:"Contrapontos, falácias e revisão de premissas",voice:"female",initials:"CO",color:"pink"}];
export const topics = [
{category:"Economia",title:"O futuro da economia brasileira: oportunidades e riscos para a próxima década"},
{category:"Cenário mundial",title:"Como a reorganização das alianças globais pode mudar o equilíbrio mundial?"},
{category:"Tecnologia",title:"A inteligência artificial vai ampliar oportunidades ou concentrar poder?"},
{category:"Política e atualidades",title:"Como fortalecer a confiança nas instituições democráticas?"},
{category:"Sociedade",title:"Quais serão os maiores desafios sociais da próxima geração?"},
{category:"Ética e futuro",title:"Deveria existir um limite para a automação de decisões humanas?"}];
