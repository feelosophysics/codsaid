import { use } from 'react'
import { ItemsContext } from '../contexts/ItemsContext'

export const useItems = () => use(ItemsContext)
