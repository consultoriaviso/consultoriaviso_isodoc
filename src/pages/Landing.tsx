import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Star, ArrowRight, Shield, Users, BarChart3, Clock, Zap, Briefcase, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { DemoRequestModal } from "@/components/DemoRequestModal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Landing = () => {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">ISO</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">ISODOC</span>
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#funcionalidades" className="text-gray-600 hover:text-blue-600 transition-colors">Funcionalidades</a>
              <a href="#depoimentos" className="text-gray-600 hover:text-blue-600 transition-colors">Depoimentos</a>
              <Link to="/auth" className="text-gray-600 hover:text-blue-600 transition-colors">Entrar</Link>
              <Button 
                onClick={() => setIsDemoModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                <Calendar className="mr-2 h-4 w-4" />
                Solicitar Demonstração
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-6xl text-center">
            <Badge className="bg-blue-100 text-blue-700 border-blue-200 mb-6">
              🚀 Sistema de Gestão Integrada (SIG) - ISO 9001, 14001 e 45001
            </Badge>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Transforme sua Gestão da Qualidade
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              O ISODOC é a plataforma completa para empresas que buscam excelência operacional. 
              Gerencie documentos, processos, auditorias e indicadores em um só lugar.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto mb-8">
              <Button 
                onClick={() => setIsDemoModalOpen(true)}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-8 py-4 text-lg"
              >
                <Calendar className="mr-2 h-5 w-5" />
                Solicitar Demonstração
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>

            <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center">
                <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
                Demonstração personalizada
              </div>
              <div className="flex items-center">
                <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
                Sem compromisso
              </div>
              <div className="flex items-center">
                <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
                Consultoria incluída
              </div>
            </div>
          </div>
        </section>

        {/* Trust Indicators */}
        <section className="py-12 bg-white/50">
          <div className="container mx-auto max-w-6xl px-4">
            <p className="text-center text-gray-500 mb-8">Confiado por mais de 1.000 empresas no Brasil</p>
            <div className="flex items-center justify-center space-x-12 opacity-60">
              <div className="text-2xl font-bold text-gray-400">PETROBRAS</div>
              <div className="text-2xl font-bold text-gray-400">VALE</div>
              <div className="text-2xl font-bold text-gray-400">EMBRAER</div>
              <div className="text-2xl font-bold text-gray-400">AMBEV</div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-white/50">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">1000+</div>
                <div className="text-gray-600">Empresas Certificadas</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">16+</div>
                <div className="text-gray-600">Módulos Integrados</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">99.9%</div>
                <div className="text-gray-600">Uptime Garantido</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">24/7</div>
                <div className="text-gray-600">Suporte Técnico</div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="funcionalidades" className="py-20 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <Badge className="bg-blue-100 text-blue-700 border-blue-200 mb-4">
                Funcionalidades Modulares SIG
              </Badge>
              <h2 className="text-4xl font-bold mb-4">
                Atenda <span className="text-blue-600">ISO 9001, ISO 14001 e ISO 45001</span> em um único sistema
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Integre processos de qualidade, meio ambiente e saúde &amp; segurança do trabalho.
                16 módulos cobrindo 100% das exigências de auditoria e operações do seu SIG.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-blue-100 hover:border-blue-300">
                  <CardHeader>
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{feature.description}</p>
                    {feature.highlights && (
                      <div className="mt-4 space-y-2">
                        {feature.highlights.map((highlight, i) => (
                          <div key={i} className="flex items-center text-sm text-blue-600">
                            <CheckCircle2 className="h-3 w-3 mr-2" />
                            {highlight}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-20 bg-white px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <Badge className="bg-blue-100 text-blue-700 border-blue-200 mb-4">Planos e Preços</Badge>
              <h2 className="text-4xl font-bold mb-4">Escolha o plano ideal</h2>
              <p className="text-xl text-gray-600">Assinatura mensal com todos os recursos que você precisa</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Card className="border-blue-100">
                <CardHeader>
                  <CardTitle className="text-xl">Básico</CardTitle>
                  <CardDescription>Ideal para começar sua jornada de qualidade</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">R$ 99</div>
                  <div className="text-gray-600 mb-6">/mês</div>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Dashboard completo</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Gestão de Não Conformidades</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Biblioteca de Documentos</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Gestão de Usuários & Permissões</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Suporte por email</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Até 10 usuários</div>
                  </div>
                  <Link to="/plan-purchase?plan=Basic">
                    <Button className="w-full">Assinar Agora</Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="border-blue-300 shadow-md">
                <CardHeader>
                  <Badge className="bg-blue-100 text-blue-700 border-blue-200 w-fit mb-2">Mais Popular</Badge>
                  <CardTitle className="text-xl">Profissional</CardTitle>
                  <CardDescription>Para empresas que buscam certificação</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">R$ 299</div>
                  <div className="text-gray-600 mb-6">/mês</div>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Tudo do Plano Básico</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Gestão de Processos</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Auditorias Internas</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Indicadores de Qualidade</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Gestão de Treinamentos</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Suporte prioritário</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Até 30 usuários</div>
                  </div>
                  <Link to="/plan-purchase?plan=Professional">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">Assinar Agora</Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="border-blue-100">
                <CardHeader>
                  <CardTitle className="text-xl">Enterprise</CardTitle>
                  <CardDescription>Solução completa para grandes operações</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">R$ 799</div>
                  <div className="text-gray-600 mb-6">/mês</div>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Tudo do Plano Profissional</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Ações Corretivas e Preventivas</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Gestão de Riscos</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Gestão de Fornecedores</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Calibração de Equipamentos</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Satisfação do Cliente</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Suporte dedicado 24/7</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Usuários ilimitados</div>
                    <div className="flex items-center text-sm"><CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />Consultoria mensal</div>
                  </div>
                  <Link to="/plan-purchase?plan=Enterprise">
                    <Button className="w-full">Assinar Agora</Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="depoimentos" className="py-20 bg-gradient-to-r from-blue-50 to-indigo-50 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">O que nossos clientes dizem</h2>
              <p className="text-xl text-gray-600">Empresas que transformaram sua gestão da qualidade</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="bg-white border-blue-100">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-gray-600 mb-4 italic">"{testimonial.text}"</p>
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {testimonial.author.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="ml-3">
                        <div className="font-semibold">{testimonial.author}</div>
                        <div className="text-sm text-gray-500">{testimonial.company}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-20 bg-white/50 px-4">
          <div className="container mx-auto max-w-4xl">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Perguntas Frequentes</h2>
              <p className="text-xl text-gray-600">Tire suas dúvidas sobre o ISODOC</p>
            </div>

            <div className="space-y-6">
              {faqs.map((faq, index) => (
                <Card key={index} className="border-blue-100">
                  <CardHeader>
                    <CardTitle className="text-lg">{faq.question}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">ISO</span>
                </div>
                <span className="text-xl font-bold">ISODOC</span>
              </div>
              <p className="text-gray-400 mb-4">
                A plataforma completa para gestão da qualidade, meio ambiente e segurança do trabalho.
              </p>
              <div className="flex space-x-4">
                <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors cursor-pointer">
                  <span className="text-xs">f</span>
                </div>
                <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors cursor-pointer">
                  <span className="text-xs">in</span>
                </div>
                <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors cursor-pointer">
                  <span className="text-xs">@</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Produto</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Funcionalidades</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrações</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Segurança</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Empresa</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Sobre nós</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Carreiras</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Imprensa</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Suporte</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentação</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Status</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contato</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} ISODOC. Todos os direitos reservados.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Termos de Uso</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Política de Privacidade</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
      
      <DemoRequestModal 
        isOpen={isDemoModalOpen} 
        onClose={() => setIsDemoModalOpen(false)} 
      />
      
      <WhatsAppButton phoneNumber="5511972070613" />
    </div>
  );
};

const features = [
  {
    icon: Shield,
    title: "Gestão de Documentos",
    description: "Controle total e integrado, com versionamento, aprovações e histórico, para documentos de Qualidade, Meio Ambiente e SST.",
    highlights: ["Controle multi-norma", "Workflow de aprovação", "Distribuição automática"]
  },
  {
    icon: BarChart3,
    title: "Não Conformidades e Incidentes",
    description: "Registro e tratamento de não conformidades de Qualidade, aspectos ambientais e incidentes de SST.",
    highlights: ["Análise 8D / PDCA", "Plano de ação ambiental e SST", "Eficácia das ações"]
  },
  {
    icon: Users,
    title: "Gestão de Competências e Treinamentos",
    description: "Matriz de competências integrando requisitos de qualidade, ambiente e segurança.",
    highlights: ["Treinamentos obrigatórios SST", "Certificações ambientais", "Plano multiárea"]
  },
  {
    icon: BarChart3,
    title: "Indicadores e KPIs",
    description: "Dashboards e análise de KPIs de desempenho de Qualidade, Ambiental e SST.",
    highlights: ["Dashboards multi-norma", "Tendências ambientais", "Alertas automáticos de SST"]
  },
  {
    icon: Shield,
    title: "Auditorias Integradas",
    description: "Planejamento, execução e evidência de auditorias conjuntas para as três normas.",
    highlights: ["Checklists integrados", "Relatórios automáticos", "Rastreabilidade plena"]
  },
  {
    icon: Zap,
    title: "Riscos e Oportunidades",
    description: "Gestão de riscos do SIG – riscos de qualidade, ambientais e ocupacionais.",
    highlights: ["Matriz integrada", "Planos de contingência", "Monitoramento contínuo"]
  },
  {
    icon: Clock,
    title: "Processos Operacionais",
    description: "Mapeie, execute e monitore processos multi-norma – inclusive ambientais e de SST.",
    highlights: ["Fluxogramas SIG", "Execução guiada", "Métricas de processo"]
  },
  {
    icon: Briefcase,
    title: "Gestão de Fornecedores",
    description: "Avaliação de fornecedores quanto aos critérios de qualidade, socioambientais e segurança do trabalho.",
    highlights: ["Avaliação ESG", "Portal do fornecedor", "Qualificação automática"]
  },
  {
    icon: Users,
    title: "Satisfação & Clima Organizacional",
    description: "Pesquisas para clientes, partes interessadas e colaboradores de acordo com as normas.",
    highlights: ["Dashboard NPS & satisfação", "Clima de SST", "Análise de impacto ambiental"]
  },
];

const testimonials = [
  {
    text: "O ISODOC transformou nossa gestão da qualidade. Conseguimos reduzir 70% do tempo gasto com documentação e aumentamos nossa eficiência operacional.",
    author: "Carlos Silva",
    company: "Indústria Metalúrgica ABC"
  },
  {
    text: "Implementamos o ISODOC em 3 meses e passamos na auditoria de certificação ISO 9001 sem nenhuma não conformidade. Sistema excepcional!",
    author: "Maria Santos",
    company: "Consultoria Omega"
  },
  {
    text: "A automação dos processos e a visibilidade em tempo real dos indicadores revolucionaram nossa tomada de decisão. Recomendo totalmente!",
    author: "João Oliveira",
    company: "Transportes Rápidos Ltda"
  }
];

const faqs = [
  {
    question: "Quanto tempo leva para implementar o ISODOC?",
    answer: "A implementação básica pode ser feita em apenas 1 dia. Para configuração completa com todos os módulos, estimamos entre 1-4 semanas, dependendo do tamanho da empresa."
  },
  {
    question: "O ISODOC atende todos os requisitos da ISO 9001:2015?",
    answer: "Sim, o ISODOC foi desenvolvido especificamente para atender 100% dos requisitos da ISO 9001:2015, além de ISO 14001 e outras normas de gestão."
  },
  {
    question: "Posso migrar meus dados atuais para o ISODOC?",
    answer: "Sim, oferecemos serviço de migração de dados gratuito para todos os planos. Nossa equipe técnica auxilia na importação de documentos, registros e configurações."
  },
  {
    question: "O sistema funciona offline?",
    answer: "O ISODOC é 100% online para garantir sincronização em tempo real. Porém, oferecemos funcionalidades offline para coleta de dados em campo, que sincronizam automaticamente."
  },
  {
    question: "Há limite de documentos ou registros?",
    answer: "Não há limite de documentos ou registros. O limite está apenas no armazenamento de arquivos, que varia conforme o plano escolhido."
  }
];

export default Landing;
