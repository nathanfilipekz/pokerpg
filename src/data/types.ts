export type PokeType =
  | 'normal' | 'fogo' | 'agua' | 'grama' | 'eletrico' | 'gelo' | 'lutador'
  | 'veneno' | 'terra' | 'voador' | 'psiquico' | 'inseto' | 'pedra'
  | 'fantasma' | 'dragao' | 'fada' | 'aco' | 'sombrio'

export const TYPE_INFO: Record<PokeType, { label: string; color: string }> = {
  normal: { label: 'Normal', color: '#a8a77a' },
  fogo: { label: 'Fogo', color: '#ee8130' },
  agua: { label: 'Água', color: '#6390f0' },
  grama: { label: 'Grama', color: '#7ac74c' },
  eletrico: { label: 'Elétrico', color: '#f7d02c' },
  gelo: { label: 'Gelo', color: '#96d9d6' },
  lutador: { label: 'Lutador', color: '#c22e28' },
  veneno: { label: 'Veneno', color: '#a33ea1' },
  terra: { label: 'Terra', color: '#e2bf65' },
  voador: { label: 'Voador', color: '#a98ff3' },
  psiquico: { label: 'Psíquico', color: '#f95587' },
  inseto: { label: 'Inseto', color: '#a6b91a' },
  pedra: { label: 'Pedra', color: '#b6a136' },
  fantasma: { label: 'Fantasma', color: '#735797' },
  dragao: { label: 'Dragão', color: '#6f35fc' },
  fada: { label: 'Fada', color: '#d685ad' },
  aco: { label: 'Aço', color: '#b7b7ce' },
  sombrio: { label: 'Sombrio', color: '#705746' },
}

// Tabela de eficácia: atacante -> defensor -> multiplicador (só o que não é 1x)
const CHART: Partial<Record<PokeType, Partial<Record<PokeType, number>>>> = {
  normal: { pedra: 0.5, fantasma: 0, aco: 0.5 },
  fogo: { fogo: 0.5, agua: 0.5, grama: 2, gelo: 2, inseto: 2, pedra: 0.5, dragao: 0.5, aco: 2 },
  agua: { fogo: 2, agua: 0.5, grama: 0.5, terra: 2, pedra: 2, dragao: 0.5 },
  grama: { fogo: 0.5, agua: 2, grama: 0.5, veneno: 0.5, terra: 2, voador: 0.5, inseto: 0.5, pedra: 2, dragao: 0.5, aco: 0.5 },
  eletrico: { agua: 2, grama: 0.5, eletrico: 0.5, terra: 0, voador: 2, dragao: 0.5 },
  gelo: { fogo: 0.5, agua: 0.5, grama: 2, gelo: 0.5, terra: 2, voador: 2, dragao: 2, aco: 0.5 },
  lutador: { sombrio: 2, normal: 2, gelo: 2, veneno: 0.5, voador: 0.5, psiquico: 0.5, inseto: 0.5, pedra: 2, fantasma: 0, aco: 2, fada: 0.5 },
  veneno: { grama: 2, veneno: 0.5, terra: 0.5, pedra: 0.5, fantasma: 0.5, aco: 0, fada: 2 },
  terra: { fogo: 2, grama: 0.5, eletrico: 2, veneno: 2, voador: 0, inseto: 0.5, pedra: 2, aco: 2 },
  voador: { grama: 2, eletrico: 0.5, lutador: 2, inseto: 2, pedra: 0.5, aco: 0.5 },
  psiquico: { lutador: 2, veneno: 2, psiquico: 0.5, aco: 0.5, sombrio: 0 },
  inseto: { sombrio: 2, fogo: 0.5, grama: 2, lutador: 0.5, veneno: 0.5, voador: 0.5, psiquico: 2, fantasma: 0.5, aco: 0.5, fada: 0.5 },
  pedra: { fogo: 2, gelo: 2, lutador: 0.5, terra: 0.5, voador: 2, inseto: 2, aco: 0.5 },
  fantasma: { normal: 0, psiquico: 2, fantasma: 2, sombrio: 0.5 },
  sombrio: { lutador: 0.5, psiquico: 2, fantasma: 2, sombrio: 0.5, fada: 0.5 },
  dragao: { dragao: 2, aco: 0.5, fada: 0 },
  fada: { sombrio: 2, fogo: 0.5, lutador: 2, veneno: 0.5, dragao: 2, aco: 0.5 },
  aco: { fogo: 0.5, agua: 0.5, eletrico: 0.5, gelo: 2, pedra: 2, aco: 0.5, fada: 2 },
}

export function effectiveness(attack: PokeType, defender: PokeType[]): number {
  return defender.reduce((mult, d) => mult * (CHART[attack]?.[d] ?? 1), 1)
}
