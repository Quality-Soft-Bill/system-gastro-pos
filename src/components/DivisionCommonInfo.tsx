// src/features/pagar/DivisionCommonInfo.tsx
import React, { useEffect } from 'react'
import InputField from './ui/InputField'
import SimpleSelect from './ui/SimpleSelect'
import Checkbox from './ui/CheckBox'
import { Division, DivisionErrors } from '../features/pagar/DivisionCards'
import { useClienteStore } from '@/stores/clienteStore'

export interface DivisionCommonInfoProps {
  division: Division
  errors: DivisionErrors
  onUpdate: (upd: Partial<Division>) => void
}

export const DivisionCommonInfo: React.FC<DivisionCommonInfoProps> = ({
  division,
  errors,
  onUpdate
}) => {
  const { traerTiposDeDocumento, tiposDocumentos } = useClienteStore()

  useEffect(() => {
    traerTiposDeDocumento()
  }, [])

  const { cedula = '', name = '', docType = '', correo = '', electronica = false } = division
  return (
    <>
      <InputField
        label="Numero de documento"
        name="cedula"
        type="number"
        value={cedula}
        onChange={(e) => onUpdate({ cedula: e.target.value })}
        placeholder="Ingrese la cédula"
        error={errors.cedula}
      />
      <SimpleSelect
        label="Tipo De Documento"
        options={tiposDocumentos}
        placeholder="Seleccione una opción"
        width="100%"
        value={docType}
        onChange={(val) => onUpdate({ docType: val })}
        error={errors.docType}
      />

      <InputField
        label="Nombre"
        name="name"
        value={name}
        onChange={(e) => onUpdate({ name: e.target.value })}
        placeholder="Ingrese el Nombre"
        error={errors.name}
      />

      <InputField
        label="Correo"
        name="correo"
        value={correo}
        onChange={(e) => onUpdate({ correo: e.target.value })}
        placeholder="Ingrese el correo"
        error={errors.correo}
      />

      <Checkbox
        label="Factura Electrónica"
        checked={electronica}
        onChange={(checked) => onUpdate({ electronica: checked })}
      />
    </>
  )
}
