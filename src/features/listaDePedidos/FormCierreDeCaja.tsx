'use client'
import BotonRestaurante from '@/components/ui/Boton'
import InputField from '../../components/ui/InputField'
import { ArrowLeft } from 'lucide-react'
import React, { useState, useEffect } from 'react'
import { toast } from 'sonner'

export type IFormCierreCaja = {
  saldoFinal: number
  observaciones: string
}

interface ModalFormProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: IFormCierreCaja) => void | Promise<void>
}

interface Errors {
  saldoFinal: boolean
}

const FormCierreCaja: React.FC<ModalFormProps> = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState<IFormCierreCaja>({
    saldoFinal: 0,
    observaciones: ''
  })
  const [errors, setErrors] = useState<Errors>({
    saldoFinal: false
  })

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'auto'
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: Errors = {
      saldoFinal: formData.saldoFinal === 0
    }
    setErrors(newErrors)
    if (Object.values(newErrors).some(Boolean)) {
      toast.error('Por favor completa el campo.')
      return
    }

    onSave(formData)
    handleVolverAtras() //Reseteamos el form
  }

  const handleVolverAtras = () => {
    setFormData({
      observaciones: '',
      saldoFinal: 0
    })
    setErrors({
      saldoFinal: false
    })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backdropFilter: 'blur(8px)',
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 201
      }}
      onClick={handleVolverAtras}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          padding: 24,
          borderRadius: 20,
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          width: '100%',
          maxWidth: 480,
          maxHeight: '90vh',
          overflowY: 'auto',
          boxSizing: 'border-box'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 24
          }}
        >
          <button onClick={handleVolverAtras}>
            <ArrowLeft size={24} color="#4B5563" />
          </button>
          <h2
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: '#374151'
            }}
          >
            Cierre de caja
          </h2>
          <div style={{ width: 24 }} />
        </header>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 24 }}>
            <InputField
              label="Saldo final contado"
              name="saldoFinal"
              type="number"
              value={formData.saldoFinal}
              onChange={(e) => setFormData({ ...formData, saldoFinal: Number(e.target.value) })}
              error={errors.saldoFinal}
            />
            <InputField
              label="Observaciones"
              name="observaciones"
              placeholder="Ingrese las observaciones"
              value={formData.observaciones}
              onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
            />
          </div>

          <footer
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
              marginTop: 24
            }}
          >
            <BotonRestaurante label="Cancelar" variacion="claro" onClick={handleVolverAtras} />
            <BotonRestaurante type="submit" label="Aceptar" />
          </footer>
        </form>
      </div>
    </div>
  )
}

export default FormCierreCaja