
import { useState } from "react";
import { MultiStandardStats } from "./MultiStandardStats";
import { MaintenanceItemsList } from "./MaintenanceItemsList";
import { MaintenanceItemDialog } from "./MaintenanceItemDialog";
import { Equipment, MaintenanceItem, MaintenanceItemType, MaintenanceStats as StatsType, Space } from "@/types/maintenance";
import { toast } from "sonner";

// Sample data for maintenance items with multi-standard support
const sampleEquipment: Equipment[] = [
  {
    id: "1",
    type: "Equipment",
    name: "Estação de Tratamento de Efluentes",
    serialNumber: "ETE-2023-001",
    brand: "EcoTech",
    model: "ET-1000",
    manufactureYear: 2020,
    department: "Meio Ambiente",
    location: "Área Industrial",
    nextMaintenanceDate: new Date(2023, 6, 15).toISOString(),
    status: "Active",
    createdAt: new Date(2022, 1, 10).toISOString(),
    // Multi-standard fields
    applicable_standards: ["ISO_14001"],
    criticality_by_standard: { ISO_14001: "critical_legal" },
    equipment_type: "environmental_treatment",
    environmental_fields: {
      environmental_aspect: "Efluentes líquidos",
      potential_impact: "Contaminação de corpos d'água",
      affected_license: "LO 123/2023",
      legal_requirement: "CONAMA 430/2011"
    }
  },
  {
    id: "2",
    type: "Equipment", 
    name: "Sistema de Ventilação Industrial",
    serialNumber: "VENT-2021-023",
    brand: "AirFlow",
    model: "AF-5000",
    manufactureYear: 2021,
    department: "Segurança",
    location: "Área de Produção",
    nextMaintenanceDate: new Date(2023, 8, 22).toISOString(),
    status: "UnderMaintenance",
    createdAt: new Date(2021, 8, 5).toISOString(),
    // Multi-standard fields
    applicable_standards: ["ISO_45001"],
    criticality_by_standard: { ISO_45001: "critical_vital" },
    equipment_type: "safety_ventilation",
    safety_fields: {
      related_hazard: "Exposição a vapores químicos",
      maintenance_risk: "Trabalho em altura",
      applicable_nr: "NR-15, NR-35",
      required_ppe: ["Capacete", "Cinto de segurança", "Máscara respiratória"],
      work_permit_required: true
    }
  },
  {
    id: "3",
    type: "Equipment",
    name: "Compressor Industrial Qualidade",
    serialNumber: "CP-2023-001", 
    brand: "Atlas Copco",
    model: "GA 15",
    manufactureYear: 2020,
    department: "Produção",
    location: "Sala de Máquinas",
    nextMaintenanceDate: new Date(2023, 9, 10).toISOString(),
    status: "Active",
    createdAt: new Date(2022, 1, 10).toISOString(),
    // Multi-standard fields
    applicable_standards: ["ISO_9001"],
    criticality_by_standard: { ISO_9001: "high" },
    equipment_type: "mechanical"
  }
];

// Sample data for spaces with multi-standard
const sampleSpaces: Space[] = [
  {
    id: "4",
    type: "Space",
    name: "Laboratório Ambiental",
    area: 50,
    floor: "1º Andar",
    constructionYear: 2018,
    constructionType: "Commercial",
    department: "Meio Ambiente",
    location: "Bloco A",
    nextMaintenanceDate: new Date(2023, 9, 10).toISOString(),
    status: "Active",
    createdAt: new Date(2020, 3, 15).toISOString(),
    // Multi-standard fields
    applicable_standards: ["ISO_14001", "ISO_9001"],
    criticality_by_standard: { 
      ISO_14001: "critical_legal",
      ISO_9001: "high"
    },
    equipment_type: "environmental_monitoring",
    environmental_fields: {
      environmental_aspect: "Análises laboratoriais",
      potential_impact: "Geração de resíduos perigosos",
      affected_license: "LO 456/2023"
    }
  }
];

// Combine equipment and spaces
const combinedItems: MaintenanceItem[] = [...sampleEquipment, ...sampleSpaces];

// Sample maintenance stats with multi-standard data
const maintenanceStats: StatsType = {
  totalEquipment: sampleEquipment.length,
  totalSpaces: sampleSpaces.length,
  scheduledMaintenances: 12,
  completedMaintenances: 45,
  criticalIssues: 3,
  upcomingMaintenances: 8,
  // Multi-standard stats
  equipmentByStandard: {
    ISO_9001: 2,
    ISO_14001: 2, 
    ISO_45001: 1
  },
  criticalEquipmentByStandard: {
    ISO_9001: 1,
    ISO_14001: 2,
    ISO_45001: 1
  },
  overdueByStandard: {
    ISO_9001: 0,
    ISO_14001: 1,
    ISO_45001: 0
  }
};

export function MaintenanceDashboard() {
  const [items, setItems] = useState<MaintenanceItem[]>(combinedItems);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MaintenanceItem | undefined>(undefined);
  const [newItemType, setNewItemType] = useState<MaintenanceItemType>("Equipment");

  const handleAddItem = (type: MaintenanceItemType) => {
    setNewItemType(type);
    setIsAddDialogOpen(true);
  };

  const handleEditItem = (item: MaintenanceItem) => {
    setSelectedItem(item);
    setIsEditDialogOpen(true);
  };

  const handleSaveItem = (item: MaintenanceItem) => {
    if (selectedItem) {
      // Update existing item
      setItems(items.map(i => i.id === item.id ? item : i));
      toast.success(`${item.type === "Equipment" ? "Equipamento" : "Espaço físico"} atualizado com sucesso!`);
    } else {
      // Add new item
      setItems([...items, item]);
      toast.success(`${item.type === "Equipment" ? "Equipamento" : "Espaço físico"} adicionado com sucesso!`);
    }
  };

  const handleAddMaintenance = (item: MaintenanceItem) => {
    toast.info(`Registro de manutenção para ${item.name} (implementação pendente)`);
  };

  const handleViewMaintenanceHistory = (item: MaintenanceItem) => {
    toast.info(`Histórico de manutenção para ${item.name} (implementação pendente)`);
  };

  // Calculate updated stats
  const stats: StatsType = {
    ...maintenanceStats,
    totalEquipment: items.filter(item => item.type === "Equipment").length,
    totalSpaces: items.filter(item => item.type === "Space").length,
  };

  return (
    <div className="space-y-6">
      <MultiStandardStats stats={stats} />
      
      <MaintenanceItemsList
        items={items}
        onAddItem={handleAddItem}
        onEditItem={handleEditItem}
        onAddMaintenance={handleAddMaintenance}
        onViewMaintenanceHistory={handleViewMaintenanceHistory}
      />
      
      {/* Add Dialog */}
      <MaintenanceItemDialog
        open={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onSave={handleSaveItem}
        type={newItemType}
      />
      
      {/* Edit Dialog */}
      <MaintenanceItemDialog
        open={isEditDialogOpen}
        onClose={() => {
          setIsEditDialogOpen(false);
          setSelectedItem(undefined);
        }}
        onSave={handleSaveItem}
        item={selectedItem}
      />
    </div>
  );
}
