export interface EquipmentItem {
  id: string
  import_id: string
  original_name: string
  cleaned_name: string
  routing: 'MKSP' | 'IT'
  override_routing: 'MKSP' | 'IT' | null
  needs_review: boolean
  item_status: 'received' | 'damaged' | 'missing' | 'needs repair' | 'retired'
  asset_id: string | null
  created_at: string
}

export interface Import {
  id: string
  filename: string
  row_count: number
  created_at: string
}
