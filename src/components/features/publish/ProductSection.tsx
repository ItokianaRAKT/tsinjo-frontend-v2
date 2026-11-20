import { categories } from '../../../data/mockData'
import type { PublishField } from '../../../hooks/usePublishOfferForm'
import { SelectField, TextField } from '../../ui/FormControls'
import { FIELDSET_CLASS, LEGEND_CLASS, type PublishSectionProps } from './shared'

const categoryOptions = categories.map(({ id, label }) => ({ value: id, label }))

/** Section « Le produit » : nom, catégorie et description. */
export function ProductSection({ values, errors, setValue }: PublishSectionProps) {
  const pick = (field: PublishField) => (value: string): void => setValue(field, value)

  return (
    <fieldset className={FIELDSET_CLASS}>
      <legend className={LEGEND_CLASS}>Le produit</legend>
      <TextField
        id="name"
        label="Nom du produit"
        value={values.name}
        error={errors.name}
        maxLength={50}
        placeholder="Ex. Mangues mûres"
        onChange={pick('name')}
      />
      <SelectField
        id="categoryId"
        label="Catégorie"
        value={values.categoryId}
        error={errors.categoryId}
        options={categoryOptions}
        onChange={pick('categoryId')}
      />
      <TextField
        id="description"
        label="Description"
        value={values.description}
        error={errors.description}
        maxLength={500}
        multiline
        placeholder="État, goût, conseils de conservation…"
        onChange={pick('description')}
      />
    </fieldset>
  )
}
