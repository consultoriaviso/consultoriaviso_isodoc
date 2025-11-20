-- Habilitar RLS para as tabelas de clientes
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

-- Políticas para a tabela clients
CREATE POLICY "Users can view clients" ON clients
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert clients" ON clients
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update clients" ON clients
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete clients" ON clients
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Políticas para a tabela client_contacts
CREATE POLICY "Users can view client contacts" ON client_contacts
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert client contacts" ON client_contacts
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update client contacts" ON client_contacts
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete client contacts" ON client_contacts
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Políticas para a tabela subscription_plans
CREATE POLICY "Users can view subscription plans" ON subscription_plans
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert subscription plans" ON subscription_plans
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update subscription plans" ON subscription_plans
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete subscription plans" ON subscription_plans
  FOR DELETE USING (auth.uid() IS NOT NULL);