import { drinkStore, useDrinkRequest } from '../data/drinkStore'
import { DrinkForm } from './DrinkForm'
import { Sheet } from './Sheet'

/** The sheet for a new or an edited session. */
export function DrinkSheet() {
  const request = useDrinkRequest()
  return (
    <Sheet open={request.open} title={request.edit ? 'Изменить запись' : 'Записать чай'} onClose={drinkStore.close} tall>
      <DrinkForm key={request.id} seed={request.seed} target={request.edit} draft={request.draft} onDone={drinkStore.close} />
    </Sheet>
  )
}
