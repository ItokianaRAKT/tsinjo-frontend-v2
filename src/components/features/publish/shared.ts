import type {
  PublishFormErrors,
  PublishField,
  PublishFormValues,
} from '../../../hooks/usePublishOfferForm'

/** État partagé par les sections du formulaire de publication. */
export interface PublishSectionProps {
  values: PublishFormValues
  errors: PublishFormErrors
  setValue: (field: PublishField, value: string) => void
}

export const FIELDSET_CLASS = 'mb-9 border-0 p-0'
export const LEGEND_CLASS = 'mb-4 font-serif text-[1.5rem] font-bold'
