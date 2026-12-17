import type { BlockOf } from '@/types/blocks'

export type PriceTablesData = BlockOf<'priceTables'>

export type PriceTableData = NonNullable<PriceTablesData['tables']>[number]

export type PriceListData = PriceTablesData['priceList']

export type InfoBoxData = PriceTablesData['infoBox']
