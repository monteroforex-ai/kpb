import { Calculator, Radar, Sparkles } from 'lucide-react'

export const NAV_ITEMS = [
  {
    to: '/radar',
    label: 'Radar de Zona',
    description: 'Mis leads y seguimiento',
    icon: Radar,
  },
  {
    to: '/priorizador',
    label: 'Priorizador IA',
    description: 'Notas y leads',
    icon: Sparkles,
  },
  {
    to: '/inversor',
    label: 'Ficha de Inversor',
    description: 'Calculadora financiera',
    icon: Calculator,
  },
]
