'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, RefreshCcw, X, Minus, Plus, Search, CheckCircle, MapPin, User, Phone, Table2, Bike, Box, Utensils } from 'lucide-react'
import { useProductosStore, IProductoConfigurableCompleto, Producto } from '@/stores/productosStore'
import { toast } from "react-hot-toast";
import { usePedidosStore } from '@/stores/pedidosStore'
import { useMesasStore } from '@/stores/mesasStore'
import BotonRestaurante from '@/components/ui/Boton'
import Spinner from '@/components/feedback/Spinner'
import { FONDO, ORANGE } from '@/styles/colors'
import Modal from '@/components/modals/Modal'

interface PedidoItem {
  id: string
  nombre: string
  precio: number
  cantidad: number
  nota?: string
  categoria?: string
  tipo?: 'simple' | 'configurable'
  opcionesSeleccionadas?: { nombreOpcion: string; valor: string; precio: number }[]
}

export interface IFormPedidos {
  id?: string
  origen: string
  telefono: string
  nombre: string
  direccion: string
  idOrdenExterna: string
  mesa: string
}

const tiposDeOrigen = [
  { id: 'MESA', nombre: 'Servicio en el local', icon: '/mesa.svg', description: 'Servicio en el local' },
  { id: 'DOMICILIO', nombre: 'A Domicilio', icon: '/domiciliario.svg', description: 'Entrega a domicilio' },
  { id: 'PARA_LLEVAR', nombre: 'Para llevar', icon: '/para_llevar.svg', description: 'Pedidos para recoger' },
]

interface ModalConfigurableProps {
  producto: IProductoConfigurableCompleto | null
  onClose: () => void
  onAdd: (item: PedidoItem) => void
  loading?: boolean
}

const ModalConfigurable = ({ producto, onClose, onAdd, loading }: ModalConfigurableProps) => {
  if (loading || !producto) {
    return (
      <Modal onClose={onClose} isOpen={true} title="Cargando...">
        <div className="p-6 flex justify-center items-center">
          <Spinner />
        </div>
      </Modal>
    )
  }

  const [selectedOptions, setSelectedOptions] = useState<Record<string, any>>(() => {
    const initialState: Record<string, any> = {}
    producto.opciones.forEach((opcion) => {
      initialState[opcion.id] = opcion.es_multiple ? [] : null
    })
    return initialState
  })

  const handleOptionChange = (optionId: string, valor: any) => {
    const opcion = producto.opciones.find((opt) => opt.id === optionId)
    if (!opcion) return

    if (opcion.es_multiple) {
      setSelectedOptions((prev) => {
        const currentValues = prev[optionId] || []
        const isSelected = currentValues.some((v: any) => v.id === valor.id)
        const newValues = isSelected ? currentValues.filter((v: any) => v.id !== valor.id) : [...currentValues, valor]
        return {
          ...prev,
          [opcion.id]: newValues,
        }
      })
    } else {
      setSelectedOptions((prev) => ({
        ...prev,
        [opcion.id]: valor,
      }))
    }
  }

  const calculatePrice = () => {
    let finalPrice = Number(producto.precio_base)
    Object.values(selectedOptions).forEach((optionValue: any) => {
      if (Array.isArray(optionValue)) {
        optionValue.forEach((v: any) => (finalPrice += Number(v.precios?.[0]?.precio || 0)))
      } else if (optionValue) {
        finalPrice += Number(optionValue.precios?.[0]?.precio || 0)
      }
    })
    return finalPrice
  }

  const handleAddToOrder = () => {
    const finalPrice = calculatePrice()
    const opcionesSeleccionadas = Object.values(selectedOptions).flatMap((optionValue: any) => {
      if (Array.isArray(optionValue)) {
        return optionValue.map((v: any) => ({
          nombreOpcion: v.configuracion_opcion_id,
          valor: v.nombre,
          precio: Number(v.precios?.[0]?.precio || 0),
        }))
      } else if (optionValue) {
        return [
          {
            nombreOpcion: optionValue.configuracion_opcion_id,
            valor: optionValue.nombre,
            precio: Number(optionValue.precios?.[0]?.precio || 0),
          },
        ]
      }
      return []
    })
    const newPedidoItem: PedidoItem = {
      id: producto.id,
      nombre: producto.nombre,
      precio: finalPrice,
      cantidad: 1,
      tipo: 'configurable',
      opcionesSeleccionadas,
    }
    onAdd(newPedidoItem)
    onClose()
  }

  return (
    <Modal onClose={onClose} isOpen={true} title={`Configurar ${producto.nombre}`}>
      <div className="p-6">
        <h2 className="text-2xl font-semibold mb-2 text-gray-900">Configurar {producto.nombre}</h2>
        <hr className="border-b border-gray-200 mb-4" />
        <div className="px-2">
          <h3 className="text-gray-600 mb-4">Precio base: ${Number(producto.precio_base).toFixed(2)}</h3>
          {producto.opciones.map((opcion) => (
            <div key={opcion.id} className="mb-4">
              <h4 className="text-lg font-bold text-gray-800 mb-2">{opcion.nombre}</h4>
              {opcion.es_multiple ? (
                <div className="flex flex-col gap-2">
                  {opcion.valores.map((valor: any) => (
                    <div key={valor.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={valor.id}
                        checked={selectedOptions[opcion.id]?.some((v: any) => v.id === valor.id) || false}
                        onChange={() => handleOptionChange(opcion.id, valor)}
                        className="form-checkbox h-5 w-5 text-orange-500 rounded-md transition-colors duration-200"
                        style={{ borderColor: ORANGE }}
                      />
                      <label htmlFor={valor.id} className="text-gray-700">
                        {valor.nombre} (+${Number(valor.precios?.[0]?.precio || 0).toFixed(2)})
                      </label>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {opcion.valores.map((valor: any) => (
                    <div key={valor.id} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={opcion.id}
                        id={`${opcion.id}-${valor.id}`}
                        checked={selectedOptions[opcion.id]?.id === valor.id}
                        onChange={() => handleOptionChange(opcion.id, valor)}
                        className="form-radio h-5 w-5 text-orange-500 rounded-full transition-colors duration-200"
                        style={{ borderColor: ORANGE }}
                      />
                      <label htmlFor={`${opcion.id}-${valor.id}`} className="text-gray-700">
                        {valor.nombre} (+${Number(valor.precios?.[0]?.precio || 0).toFixed(2)})
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-6">
          <BotonRestaurante onClick={handleAddToOrder} label={`Agregar al pedido ($${calculatePrice().toFixed(2)})`} />
        </div>
      </div>
    </Modal>
  )
}
const convertirAItemPedido = (producto: Producto): PedidoItem => {
  return {
    id: producto.id,
    nombre: producto.nombre,
    precio: Number(producto.precio),
    cantidad: 1,
    tipo: 'simple',
    nota: '',
  }
}

export default function CreacionDePedidos() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mesa = searchParams.get('mesa')
  const pedidoId = searchParams.get('pedidoId')
  const { traerCategorias, categorias, traerProductos, productos, loading, traerProductoConfigurable } = useProductosStore()
  const { crearPedido, actualizarPedido, loading: loadingPedidos } = usePedidosStore()
  const { traerMesasLibres, mesasLibres } = useMesasStore()
  const [pedidoItems, setPedidoItems] = useState<PedidoItem[]>([])
  const [total, setTotal] = useState(0)
  const [readyCount, setReadyCount] = useState(0)
  const [activeCat, setActiveCat] = useState('')
  const [infoPedido, setInfoPedido] = useState<IFormPedidos>({
    origen: '',
    telefono: '',
    nombre: '',
    direccion: '',
    idOrdenExterna: '',
    mesa: mesa || '',
  })
  const isEditing = !!searchParams.get('edit')
  const [errors, setErrors] = useState({
    origen: false,
    telefono: false,
    direccion: false,
    nombre: false,
    idOrdenExterna: false,
    mesa: false,
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [showConfigurableModal, setShowConfigurableModal] = useState(false)
  const [productoConfigurable, setProductoConfigurable] = useState<IProductoConfigurableCompleto | null>(null)
  const [loadingInitialData, setLoadingInitialData] = useState(true);

  useEffect(() => {
    traerCategorias()
    traerProductos()
    traerMesasLibres()
  }, [traerCategorias, traerProductos, traerMesasLibres])
  useEffect(() => {
    if (categorias.length > 0 && !activeCat) {
      setActiveCat(categorias[0].nombre)
    }
  }, [categorias, activeCat])
  useEffect(() => {
    const totalCount = pedidoItems.reduce((acc, cur) => acc + cur.cantidad * cur.precio, 0)
    setTotal(totalCount)
    setReadyCount(pedidoItems.length)
  }, [pedidoItems])
  useEffect(() => {
    const fetchPedidoData = async () => {
      if (isEditing && pedidoId) {
        setLoadingInitialData(true);
        const pedido = await usePedidosStore.getState().traerPedidoPorId?.(pedidoId);
  
        if (pedido) {
          // Establece la información general del pedido.
          setInfoPedido({
            origen: pedido.tipo_pedido,
            telefono: pedido.cliente_telefono || '',
            nombre: pedido.cliente_nombre || '',
            direccion: pedido.cliente_direccion || '',
            idOrdenExterna: pedido.idOrdenExterna || '',
            mesa: pedido.mesa_id || '',
          });
  
          // Mapea los ítems del pedido a la estructura local `PedidoItem`.
          const items = pedido.pedidoItems.map((item: any) => {
            const tipo: 'simple' | 'configurable' = item.producto_configurable_id ? 'configurable' : 'simple';
            const nombre = item.producto?.nombre || 'Producto Desconocido';
            
            return {
              id: item.producto_id,
              nombre: nombre,
              precio: Number(item.precio_unitario_al_momento_venta),
              cantidad: item.cantidad,
              nota: item.notas_item || '',
              tipo: tipo,
              opcionesSeleccionadas: item.configuracion_json ? JSON.parse(item.configuracion_json) : [],
            };
          });
  
          setPedidoItems(items);
        } else {
          toast.error('No se pudo cargar el pedido. Por favor, intente de nuevo.');
        }
        setLoadingInitialData(false); // La carga ha terminado
      } else {
        setLoadingInitialData(false); // Si no estamos en edición, la carga inicial ha terminado
      }
    };
  
    fetchPedidoData();
  }, [isEditing, pedidoId]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setInfoPedido((prev) => ({ ...prev, [name]: value }))
  }

  const handleCantidad = (item: PedidoItem, delta: number) => {
    setPedidoItems((prev) => {
      const existing = prev.find((p) => p.id === item.id)
      if (existing) {
        const updated = prev
          .map((p) => (p.id === item.id ? { ...p, cantidad: Math.max(0, p.cantidad + delta) } : p))
          .filter((p) => p.cantidad > 0)
        return updated
      } else if (delta > 0) {
        return [...prev, { ...item, cantidad: 1, nota: '' }]
      }
      return prev
    })
  }

  const handleNotaChange = (id: string, nota: string) => {
    setPedidoItems((prev) => prev.map((p) => (p.id === id ? { ...p, nota } : p)))
  }

  const handleOpenConfigurableModal = async (id: string) => {
    setProductoConfigurable(null)
    setShowConfigurableModal(true)
    const data = await traerProductoConfigurable(id)
    setProductoConfigurable(data || null)
  }

  const handleAddToPedido = (newPedidoItem: PedidoItem) => {
    setPedidoItems((prev) => {
      const existing = prev.find((p) => p.id === newPedidoItem.id)
      if (existing && newPedidoItem.tipo === 'simple') {
        return prev.map((p) => (p.id === newPedidoItem.id ? { ...p, cantidad: p.cantidad + 1 } : p))
      }
      return [...prev, { ...newPedidoItem, cantidad: 1 }]
    })
  }

  const handleGenerarPedido = () => {
    const newErrors = {
      origen: false,
      telefono: false,
      direccion: false,
      nombre: false,
      idOrdenExterna: false,
      mesa: false,
    }

    let valid = true

    if (infoPedido.origen === 'DOMICILIO') {
      if (!infoPedido.telefono || infoPedido.telefono.replace(/\D/g, '').length < 7) {
        newErrors.telefono = true
        toast.error('Teléfono debe tener al menos 7 dígitos')
        valid = false
      }
      if (!infoPedido.nombre) {
        newErrors.nombre = true
        toast.error('Nombre es requerido')
        valid = false
      }
      if (!infoPedido.direccion) {
        newErrors.direccion = true
        toast.error('Dirección es requerida')
        valid = false
      }
    }

    if (infoPedido.origen === 'MESA') {
      if (!infoPedido.mesa) {
        newErrors.mesa = true
        toast.error('Número de mesa es requerido')
        valid = false
      }
    }
    setErrors(newErrors)
    if (!valid) return
    if (pedidoItems.length === 0) {
      toast.error('Agrega al menos un producto al pedido')
      return
    }
    const payloadProductos = pedidoItems.map((item) => ({
      id: item.id,
      cantidad: item.cantidad,
      nota: item.nota,
      opciones: item.tipo === 'configurable' ? item.opcionesSeleccionadas : undefined,
    }));

    const pedido = {
      ...infoPedido,
      productos: payloadProductos,
      total,
      ...(isEditing && pedidoId ? { id: pedidoId } : {}),
    }

    if (isEditing) {
      actualizarPedido(pedido)
      router.push('/cajero')
    } else {
      crearPedido(pedido)
      router.push('/cajero')
    }
  }

  const handleCancel = () => {
    router.back()
  }

  const filteredItems = useMemo(() => {
    const items = productos.filter((it: Producto) => 'categoria' in it && it.categoria === activeCat)
    if (searchTerm) {
      return items.filter(item => item.nombre.toLowerCase().includes(searchTerm.toLowerCase()))
    }
    return items
  }, [productos, activeCat, searchTerm])

  const findCantidad = (id: string) => pedidoItems.find((p) => p.id === id)?.cantidad || 0
  const findNota = (id: string) => pedidoItems.find((p) => p.id === id)?.nota || ''

  if (loading || loadingPedidos || loadingInitialData) {
    return <Spinner />;
  }
  
  return (
    <>
      <div className="min-h-screen p-6 font-lato flex flex-col lg:flex-row gap-8" style={{ backgroundColor: FONDO }}>
        <div className="flex-shrink-0 flex flex-col items-center lg:w-1/4">
          <h1 className="text-2xl font-semibold text-gray-900 m-0 text-center lg:text-left">
            {isEditing ? 'Actualizando' : 'Creando'} Pedido
          </h1>
          <div className="flex flex-col gap-4 w-full max-w-xs mt-6">
            {tiposDeOrigen.map((origen) => {
              const isActive = infoPedido.origen === origen.id
              const imgClassName = isActive ? 'invert' : ''
              return (
                <button
                  key={origen.id}
                  className={`
                    flex flex-col items-center justify-center gap-2 p-6 rounded-xl shadow-md transition-all duration-300
                    ${isActive ? 'bg-orange-500 text-white transform scale-105' : 'bg-white text-gray-700 hover:bg-gray-50'}
                  `}
                  onClick={() => setInfoPedido((prev) => ({ ...prev, origen: origen.id }))}
                >
                  <img src={origen.icon} alt={origen.nombre} width={80} height={80} className={imgClassName} />
                  <h2 className="text-base font-bold text-center">{origen.nombre}</h2>
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex-grow flex flex-col">
          {infoPedido.origen && (
            <div className="space-y-4 mb-8">
              {infoPedido.origen === 'DOMICILIO' && (
                <>
                  <h2 className="text-xl font-semibold text-gray-800 mb-4">Detalles de la entrega</h2>
                  <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-300">
                    <Phone size={20} className="text-gray-500 flex-shrink-0" />
                    <input
                      type="tel"
                      name="telefono"
                      value={infoPedido.telefono}
                      onChange={handleChange}
                      placeholder="Teléfono"
                      className="w-full focus:outline-none bg-white text-gray-700"
                    />
                  </div>
                  <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-300">
                    <User size={20} className="text-gray-500 flex-shrink-0" />
                    <input
                      type="text"
                      name="nombre"
                      value={infoPedido.nombre}
                      onChange={handleChange}
                      placeholder="Nombre"
                      className="w-full focus:outline-none bg-white text-gray-700"
                    />
                  </div>
                  <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-300">
                    <MapPin size={20} className="text-gray-500 flex-shrink-0" />
                    <input
                      type="text"
                      name="direccion"
                      value={infoPedido.direccion}
                      onChange={handleChange}
                      placeholder="Dirección"
                      className="w-full focus:outline-none bg-white text-gray-700"
                    />
                  </div>
                </>
              )}
              {infoPedido.origen === 'MESA' && (
                <>
                  <h2 className="text-xl font-semibold text-gray-800 mb-4">Seleccione una mesa</h2>
                  {mesasLibres.length === 0 ? (
                    <div className="flex items-center gap-3 mb-4 p-4 border border-gray-300 rounded-lg bg-red-50 text-red-700">
                      <h1 className="text-lg m-0">No hay mesas disponibles</h1>
                      <BotonRestaurante
                        label="Recargar"
                        variacion="claro"
                        onClick={() => {
                          toast.success('Recargando...')
                          traerMesasLibres()
                        }}
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                      {mesasLibres.map((mesa) => {
                        const isActive = infoPedido.mesa === mesa.id
                        const imgClassName = isActive ? 'invert' : ''
                        return (
                          <button
                            key={mesa.id}
                            className={`
                              flex flex-col items-center p-4 rounded-lg shadow-sm transition-colors duration-200
                              ${isActive ? 'bg-orange-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}
                            `}
                            onClick={() => setInfoPedido(prev => ({ ...prev, mesa: mesa.id }))}
                          >
                            <img src="/mesa.svg" alt="Mesa" width={60} height={60} className={imgClassName} />
                            <span className="mt-1 font-semibold">{mesa.nombre}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </>
              )}

              {/* Catálogo de Productos */}
              <div className="relative w-full mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Buscar productos por nombre..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                />
              </div>

              <nav className="flex items-center justify-start gap-2 my-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
                {categorias.map((cat: { id: string; nombre: string }) => (
                  <button
                    key={cat.id}
                    className={`
                      py-2 px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors duration-200 ease-in-out flex-shrink-0
                      ${activeCat === cat.nombre ? 'bg-orange-500 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-300'}
                    `}
                    onClick={() => setActiveCat(cat.nombre)}
                  >
                    {cat.nombre}
                  </button>
                ))}
              </nav>

              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                {filteredItems.map((item) => {
                  const isConfigurable = item.tipo === 'configurable'
                  const itemPrecio = isConfigurable ? item.precio_base : item.precio
                  const cantidadEnCarrito = findCantidad(item.id)

                  return (
                    <div
                      key={item.id}
                      className="
                        border border-gray-200 rounded-xl p-4 bg-white shadow-md flex flex-col items-center text-center cursor-pointer transition-transform transform hover:scale-105 hover:shadow-lg
                      "
                    >
                      <h2 className="text-lg font-bold text-gray-800 mb-1">{item.nombre}</h2>
                      <div className="text-sm text-gray-600 mb-3">
                        Precio: ${Number(itemPrecio).toFixed(2)}
                      </div>
                      
                      {isConfigurable ? (
                        <BotonRestaurante
                          label="Configurar"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleOpenConfigurableModal(item.id)
                          }}
                        />
                      ) : (
                        <div className="flex items-center gap-2 my-2">
                          <button
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-gray-700 border border-gray-300 shadow-sm hover:bg-gray-100 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleCantidad(convertirAItemPedido(item), -1)
                            }}
                          >
                            <Minus size={16} />
                          </button>
                          <div className="w-10 text-center font-semibold text-lg">{cantidadEnCarrito}</div>
                          <button
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-orange-500 text-white shadow-sm hover:bg-orange-600 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleAddToPedido(convertirAItemPedido(item))
                            }}
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      )}
                      
                      {(cantidadEnCarrito > 0 || isConfigurable) && (
                        <textarea
                          className="w-full border border-gray-300 rounded-lg p-2 text-sm resize-y mt-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          placeholder="Nota (sin azúcar, etc.)"
                          value={findNota(item.id)}
                          onChange={(e) => handleNotaChange(item.id, e.target.value)}
                        />
                      )}
                    </div>
                  )
                })}
              </section>
            </div>
          )}
        </div>
      </div>
      <footer className="fixed bottom-0 left-0 right-0 p-6 bg-white shadow-lg flex justify-between items-center z-10">
        <div className="text-xl font-semibold text-gray-900">
          TOTAL: ${total.toFixed(2)}
        </div>
        <BotonRestaurante label={isEditing ? 'Guardar Cambios' : `Generar Pedido (${readyCount} ítems)`} onClick={handleGenerarPedido} />
      </footer>
      {(loading || loadingPedidos) && <Spinner />}
      {showConfigurableModal && (
        <ModalConfigurable
          producto={productoConfigurable}
          onClose={() => setShowConfigurableModal(false)}
          onAdd={handleAddToPedido}
          loading={loading}
        />
      )}
    </>
  )
}


// 'use client'

// import { useState, useEffect, useMemo } from 'react'
// import { useRouter, useSearchParams } from 'next/navigation'
// import { ArrowLeft, RefreshCcw, X, Minus, Plus, Search, CheckCircle, MapPin, User, Phone, Table2, Bike, Box, Utensils } from 'lucide-react'
// import { useProductosStore, IProductoConfigurableCompleto, Producto } from '@/stores/productosStore'
// import { toast } from "react-hot-toast";
// import { usePedidosStore } from '@/stores/pedidosStore'
// import { useMesasStore } from '@/stores/mesasStore'
// import BotonRestaurante from '@/components/ui/Boton'
// import Spinner from '@/components/feedback/Spinner'
// import { FONDO, ORANGE } from '@/styles/colors'
// import Modal from '@/components/modals/Modal'

// interface PedidoItem {
//   id: string
//   nombre: string
//   precio: number
//   cantidad: number
//   nota?: string
//   categoria?: string
//   tipo?: 'simple' | 'configurable'
//   opcionesSeleccionadas?: { nombreOpcion: string; valor: string; precio: number }[]
// }

// export interface IFormPedidos {
//   id?: string
//   origen: string
//   telefono: string
//   nombre: string
//   direccion: string
//   idOrdenExterna: string
//   mesa: string
// }

// const tiposDeOrigen = [
//   { id: 'MESA', nombre: 'Servicio en el local', icon: '/mesa.svg', description: 'Servicio en el local' },
//   { id: 'DOMICILIO', nombre: 'A Domicilio', icon: '/domiciliario.svg', description: 'Entrega a domicilio' },
//   { id: 'PARA_LLEVAR', nombre: 'Para llevar', icon: '/para_llevar.svg', description: 'Pedidos para recoger' },
// ]

// interface ModalConfigurableProps {
//   producto: IProductoConfigurableCompleto | null
//   onClose: () => void
//   onAdd: (item: PedidoItem) => void
// }

// const ModalConfigurable = ({ producto, onClose, onAdd }: ModalConfigurableProps) => {
//   if (!producto) {
//     return <Spinner />
//   }

//   const [selectedOptions, setSelectedOptions] = useState<Record<string, any>>(() => {
//     const initialState: Record<string, any> = {}
//     producto.opciones.forEach((opcion) => {
//       initialState[opcion.id] = opcion.es_multiple ? [] : null
//     })
//     return initialState
//   })

//   const handleOptionChange = (optionId: string, valor: any) => {
//     const opcion = producto.opciones.find((opt) => opt.id === optionId)
//     if (!opcion) return

//     if (opcion.es_multiple) {
//       setSelectedOptions((prev) => {
//         const currentValues = prev[optionId] || []
//         const isSelected = currentValues.some((v: any) => v.id === valor.id)
//         const newValues = isSelected ? currentValues.filter((v: any) => v.id !== valor.id) : [...currentValues, valor]
//         return {
//           ...prev,
//           [opcion.id]: newValues,
//         }
//       })
//     } else {
//       setSelectedOptions((prev) => ({
//         ...prev,
//         [opcion.id]: valor,
//       }))
//     }
//   }

//   const calculatePrice = () => {
//     let finalPrice = Number(producto.precio_base)
//     Object.values(selectedOptions).forEach((optionValue: any) => {
//       if (Array.isArray(optionValue)) {
//         optionValue.forEach((v: any) => (finalPrice += Number(v.precios?.[0]?.precio || 0)))
//       } else if (optionValue) {
//         finalPrice += Number(optionValue.precios?.[0]?.precio || 0)
//       }
//     })
//     return finalPrice
//   }

//   const handleAddToOrder = () => {
//     const finalPrice = calculatePrice()
//     const opcionesSeleccionadas = Object.values(selectedOptions).flatMap((optionValue: any) => {
//       if (Array.isArray(optionValue)) {
//         return optionValue.map((v: any) => ({
//           nombreOpcion: v.configuracion_opcion_id,
//           valor: v.nombre,
//           precio: Number(v.precios?.[0]?.precio || 0),
//         }))
//       } else if (optionValue) {
//         return [
//           {
//             nombreOpcion: optionValue.configuracion_opcion_id,
//             valor: optionValue.nombre,
//             precio: Number(optionValue.precios?.[0]?.precio || 0),
//           },
//         ]
//       }
//       return []
//     })
//     const newPedidoItem: PedidoItem = {
//       id: producto.id,
//       nombre: producto.nombre,
//       precio: finalPrice,
//       cantidad: 1,
//       tipo: 'configurable',
//       opcionesSeleccionadas,
//     }
//     onAdd(newPedidoItem)
//     onClose()
//   }

//   return (
//     <Modal onClose={onClose} isOpen={true} title={`Configurar ${producto.nombre}`}>
//       <div className="p-6">
//         <h2 className="text-2xl font-semibold mb-2 text-gray-900">Configurar {producto.nombre}</h2>
//         <hr className="border-b border-gray-200 mb-4" />
//         <div className="px-2">
//           <h3 className="text-gray-600 mb-4">Precio base: ${Number(producto.precio_base).toFixed(2)}</h3>
//           {producto.opciones.map((opcion) => (
//             <div key={opcion.id} className="mb-4">
//               <h4 className="text-lg font-bold text-gray-800 mb-2">{opcion.nombre}</h4>
//               {opcion.es_multiple ? (
//                 <div className="flex flex-col gap-2">
//                   {opcion.valores.map((valor: any) => (
//                     <div key={valor.id} className="flex items-center gap-2">
//                       <input
//                         type="checkbox"
//                         id={valor.id}
//                         checked={selectedOptions[opcion.id]?.some((v: any) => v.id === valor.id) || false}
//                         onChange={() => handleOptionChange(opcion.id, valor)}
//                         className="form-checkbox h-5 w-5 text-orange-500 rounded-md transition-colors duration-200"
//                         style={{ borderColor: ORANGE }}
//                       />
//                       <label htmlFor={valor.id} className="text-gray-700">
//                         {valor.nombre} (+${Number(valor.precios?.[0]?.precio || 0).toFixed(2)})
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <div className="flex flex-col gap-2">
//                   {opcion.valores.map((valor: any) => (
//                     <div key={valor.id} className="flex items-center gap-2">
//                       <input
//                         type="radio"
//                         name={opcion.id}
//                         id={`${opcion.id}-${valor.id}`}
//                         checked={selectedOptions[opcion.id]?.id === valor.id}
//                         onChange={() => handleOptionChange(opcion.id, valor)}
//                         className="form-radio h-5 w-5 text-orange-500 rounded-full transition-colors duration-200"
//                         style={{ borderColor: ORANGE }}
//                       />
//                       <label htmlFor={`${opcion.id}-${valor.id}`} className="text-gray-700">
//                         {valor.nombre} (+${Number(valor.precios?.[0]?.precio || 0).toFixed(2)})
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//         <div className="flex justify-end mt-6">
//           <BotonRestaurante onClick={handleAddToOrder} label={`Agregar al pedido ($${calculatePrice().toFixed(2)})`} />
//         </div>
//       </div>
//     </Modal>
//   )
// }
// const convertirAItemPedido = (producto: Producto): PedidoItem => {
//   return {
//     id: producto.id,
//     nombre: producto.nombre,
//     precio: Number(producto.precio),
//     cantidad: 1,
//     tipo: 'simple',
//     nota: '',
//   }
// }

// export default function CreacionDePedidos() {
//   const router = useRouter()
//   const searchParams = useSearchParams()
//   const mesa = searchParams.get('mesa')
//   const pedidoId = searchParams.get('pedidoId')
//   const { traerCategorias, categorias, traerProductos, productos, loading, traerProductoConfigurable } = useProductosStore()
//   const { crearPedido, actualizarPedido, loading: loadingPedidos } = usePedidosStore()
//   const { traerMesasLibres, mesasLibres } = useMesasStore()
//   const [pedidoItems, setPedidoItems] = useState<PedidoItem[]>([])
//   const [total, setTotal] = useState(0)
//   const [readyCount, setReadyCount] = useState(0)
//   const [activeCat, setActiveCat] = useState('')
//   const [infoPedido, setInfoPedido] = useState<IFormPedidos>({
//     origen: '',
//     telefono: '',
//     nombre: '',
//     direccion: '',
//     idOrdenExterna: '',
//     mesa: mesa || '',
//   })
//   const isEditing = !!searchParams.get('edit')
//   const [errors, setErrors] = useState({
//     origen: false,
//     telefono: false,
//     direccion: false,
//     nombre: false,
//     idOrdenExterna: false,
//     mesa: false,
//   })
//   const [searchTerm, setSearchTerm] = useState('')
//   const [showConfigurableModal, setShowConfigurableModal] = useState(false)
//   const [productoConfigurable, setProductoConfigurable] = useState<IProductoConfigurableCompleto | null>(null)
//   useEffect(() => {
//     traerCategorias()
//     traerProductos()
//     traerMesasLibres()
//   }, [traerCategorias, traerProductos, traerMesasLibres])
//   useEffect(() => {
//     if (categorias.length > 0 && !activeCat) {
//       setActiveCat(categorias[0].nombre)
//     }
//   }, [categorias, activeCat])
//   useEffect(() => {
//     const totalCount = pedidoItems.reduce((acc, cur) => acc + cur.cantidad * cur.precio, 0)
//     setTotal(totalCount)
//     setReadyCount(pedidoItems.length)
//   }, [pedidoItems])
// useEffect(() => {
//   if (isEditing && pedidoId) {
//     const fetchPedidoData = async () => {
//       const pedido = await usePedidosStore.getState().traerPedidoPorId?.(pedidoId);
//       if (pedido) {
//         setInfoPedido({
//           origen: pedido.tipo_pedido,
//           telefono: pedido.cliente_telefono || '',
//           nombre: pedido.cliente_nombre || '',
//           direccion: pedido.cliente_direccion || '',
//           idOrdenExterna: pedido.idOrdenExterna || '',
//           mesa: pedido.mesa_id || '',
//         });
//         const items = pedido.pedidoItems.map((item: any) => {
//           const tipo: 'simple' | 'configurable' = item.producto_configurable_id ? 'configurable' : 'simple';
//           const nombre = item.producto?.nombre || 'Producto Desconocido';
//           return {
//             id: item.producto_id,
//             nombre: nombre,
//             precio: Number(item.precio_unitario_al_momento_venta),
//             cantidad: item.cantidad,
//             nota: item.notas_item || '',
//             tipo: tipo,
//             opcionesSeleccionadas: item.configuracion_json || [],
//           } as PedidoItem;
//         });
//         setPedidoItems(items);
//       } else {
//         toast.error('No se pudo cargar el pedido. Por favor, intente de nuevo.');
//       }
//     };
//     fetchPedidoData();
//   }
// }, [isEditing, pedidoId]); 
//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//     const { name, value } = e.target
//     setInfoPedido((prev) => ({ ...prev, [name]: value }))
//   }

//   const handleCantidad = (item: PedidoItem, delta: number) => {
//     setPedidoItems((prev) => {
//       const existing = prev.find((p) => p.id === item.id)
//       if (existing) {
//         const updated = prev
//           .map((p) => (p.id === item.id ? { ...p, cantidad: Math.max(0, p.cantidad + delta) } : p))
//           .filter((p) => p.cantidad > 0)
//         return updated
//       } else if (delta > 0) {
//         return [...prev, { ...item, cantidad: 1, nota: '' }]
//       }
//       return prev
//     })
//   }

//   const handleNotaChange = (id: string, nota: string) => {
//     setPedidoItems((prev) => prev.map((p) => (p.id === id ? { ...p, nota } : p)))
//   }

//   const handleOpenConfigurableModal = async (id: string) => {
//     setProductoConfigurable(null)
//     setShowConfigurableModal(true)
//     const data = await traerProductoConfigurable(id)
//     setProductoConfigurable(data || null)
//   }

//   const handleAddToPedido = (newPedidoItem: PedidoItem) => {
//     setPedidoItems((prev) => {
//       const existing = prev.find((p) => p.id === newPedidoItem.id)
//       if (existing && newPedidoItem.tipo === 'simple') {
//         return prev.map((p) => (p.id === newPedidoItem.id ? { ...p, cantidad: p.cantidad + 1 } : p))
//       }
//       return [...prev, { ...newPedidoItem, cantidad: 1 }]
//     })
//   }

//   const handleGenerarPedido = () => {
//     const newErrors = {
//       origen: false,
//       telefono: false,
//       direccion: false,
//       nombre: false,
//       idOrdenExterna: false,
//       mesa: false,
//     }

//     let valid = true

//     if (infoPedido.origen === 'DOMICILIO') {
//       if (!infoPedido.telefono || infoPedido.telefono.replace(/\D/g, '').length < 7) {
//         newErrors.telefono = true
//         toast.error('Teléfono debe tener al menos 7 dígitos')
//         valid = false
//       }
//       if (!infoPedido.nombre) {
//         newErrors.nombre = true
//         toast.error('Nombre es requerido')
//         valid = false
//       }
//       if (!infoPedido.direccion) {
//         newErrors.direccion = true
//         toast.error('Dirección es requerida')
//         valid = false
//       }
//     }

//     if (infoPedido.origen === 'MESA') {
//       if (!infoPedido.mesa) {
//         newErrors.mesa = true
//         toast.error('Número de mesa es requerido')
//         valid = false
//       }
//     }
//     setErrors(newErrors)
//     if (!valid) return
//     if (pedidoItems.length === 0) {
//       toast.error('Agrega al menos un producto al pedido')
//       return
//     }
//     const payloadProductos = pedidoItems.map((item) => ({
//       id: item.id,
//       cantidad: item.cantidad,
//       nota: item.nota,
//       opciones: item.tipo === 'configurable' ? item.opcionesSeleccionadas : undefined,
//     }));

//     const pedido = {
//       ...infoPedido,
//       productos: payloadProductos,
//       total,
//       ...(isEditing && pedidoId ? { id: pedidoId } : {}),
//     }

//     if (isEditing) {
//       actualizarPedido(pedido)
//       router.push('/cajero')
//     } else {
//       crearPedido(pedido)
//       router.push('/cajero')
//     }
//   }

//   const handleCancel = () => {
//     router.back()
//   }

//   const filteredItems = useMemo(() => {
//     const items = productos.filter((it: Producto) => 'categoria' in it && it.categoria === activeCat)
//     if (searchTerm) {
//       return items.filter(item => item.nombre.toLowerCase().includes(searchTerm.toLowerCase()))
//     }
//     return items
//   }, [productos, activeCat, searchTerm])

//   const findCantidad = (id: string) => pedidoItems.find((p) => p.id === id)?.cantidad || 0
//   const findNota = (id: string) => pedidoItems.find((p) => p.id === id)?.nota || ''

//   return (
//     <>
//       <div className="min-h-screen p-6 font-lato flex flex-col lg:flex-row gap-8" style={{ backgroundColor: FONDO }}>
//         <div className="flex-shrink-0 flex flex-col items-center lg:w-1/4">
//           <h1 className="text-2xl font-semibold text-gray-900 m-0 text-center lg:text-left">
//             {isEditing ? 'Actualizando' : 'Creando'} Pedido
//           </h1>
//           <div className="flex flex-col gap-4 w-full max-w-xs mt-6">
//             {tiposDeOrigen.map((origen) => {
//               const isActive = infoPedido.origen === origen.id
//               const imgClassName = isActive ? 'invert' : ''
//               return (
//                 <button
//                   key={origen.id}
//                   className={`
//                     flex flex-col items-center justify-center gap-2 p-6 rounded-xl shadow-md transition-all duration-300
//                     ${isActive ? 'bg-orange-500 text-white transform scale-105' : 'bg-white text-gray-700 hover:bg-gray-50'}
//                   `}
//                   onClick={() => setInfoPedido((prev) => ({ ...prev, origen: origen.id }))}
//                 >
//                   <img src={origen.icon} alt={origen.nombre} width={80} height={80} className={imgClassName} />
//                   <h2 className="text-base font-bold text-center">{origen.nombre}</h2>
//                 </button>
//               )
//             })}
//           </div>
//         </div>
//         <div className="flex-grow flex flex-col">
//           {infoPedido.origen && (
//             <div className="space-y-4 mb-8">
//               {infoPedido.origen === 'DOMICILIO' && (
//                 <>
//                   <h2 className="text-xl font-semibold text-gray-800 mb-4">Detalles de la entrega</h2>
//                   <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-300">
//                     <Phone size={20} className="text-gray-500 flex-shrink-0" />
//                     <input
//                       type="tel"
//                       name="telefono"
//                       value={infoPedido.telefono}
//                       onChange={handleChange}
//                       placeholder="Teléfono"
//                       className="w-full focus:outline-none bg-white text-gray-700"
//                     />
//                   </div>
//                   <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-300">
//                     <User size={20} className="text-gray-500 flex-shrink-0" />
//                     <input
//                       type="text"
//                       name="nombre"
//                       value={infoPedido.nombre}
//                       onChange={handleChange}
//                       placeholder="Nombre"
//                       className="w-full focus:outline-none bg-white text-gray-700"
//                     />
//                   </div>
//                   <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-300">
//                     <MapPin size={20} className="text-gray-500 flex-shrink-0" />
//                     <input
//                       type="text"
//                       name="direccion"
//                       value={infoPedido.direccion}
//                       onChange={handleChange}
//                       placeholder="Dirección"
//                       className="w-full focus:outline-none bg-white text-gray-700"
//                     />
//                   </div>
//                 </>
//               )}
//               {infoPedido.origen === 'MESA' && (
//                 <>
//                   <h2 className="text-xl font-semibold text-gray-800 mb-4">Seleccione una mesa</h2>
//                   {mesasLibres.length === 0 ? (
//                     <div className="flex items-center gap-3 mb-4 p-4 border border-gray-300 rounded-lg bg-red-50 text-red-700">
//                       <h1 className="text-lg m-0">No hay mesas disponibles</h1>
//                       <BotonRestaurante
//                         label="Recargar"
//                         variacion="claro"
//                         onClick={() => {
//                           toast.success('Recargando...')
//                           traerMesasLibres()
//                         }}
//                       />
//                     </div>
//                   ) : (
//                     <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
//                       {mesasLibres.map((mesa) => {
//                         const isActive = infoPedido.mesa === mesa.id
//                         const imgClassName = isActive ? 'invert' : ''
//                         return (
//                           <button
//                             key={mesa.id}
//                             className={`
//                               flex flex-col items-center p-4 rounded-lg shadow-sm transition-colors duration-200
//                               ${isActive ? 'bg-orange-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}
//                             `}
//                             onClick={() => setInfoPedido(prev => ({ ...prev, mesa: mesa.id }))}
//                           >
//                             <img src="/mesa.svg" alt="Mesa" width={60} height={60} className={imgClassName} />
//                             <span className="mt-1 font-semibold">{mesa.nombre}</span>
//                           </button>
//                         )
//                       })}
//                     </div>
//                   )}
//                 </>
//               )}

//               {/* Catálogo de Productos */}
//               <div className="relative w-full mb-4">
//                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//                 <input
//                   type="text"
//                   placeholder="Buscar productos por nombre..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
//                 />
//               </div>

//               <nav className="flex items-center justify-start gap-2 my-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
//                 {categorias.map((cat: { id: string; nombre: string }) => (
//                   <button
//                     key={cat.id}
//                     className={`
//                       py-2 px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors duration-200 ease-in-out flex-shrink-0
//                       ${activeCat === cat.nombre ? 'bg-orange-500 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-300'}
//                     `}
//                     onClick={() => setActiveCat(cat.nombre)}
//                   >
//                     {cat.nombre}
//                   </button>
//                 ))}
//               </nav>

//               <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
//                 {filteredItems.map((item) => {
//                   const isConfigurable = item.tipo === 'configurable'
//                   const itemPrecio = isConfigurable ? item.precio_base : item.precio
//                   const cantidadEnCarrito = findCantidad(item.id)

//                   return (
//                     <div
//                       key={item.id}
//                       className="
//                         border border-gray-200 rounded-xl p-4 bg-white shadow-md flex flex-col items-center text-center cursor-pointer transition-transform transform hover:scale-105 hover:shadow-lg
//                       "
//                     >
//                       <h2 className="text-lg font-bold text-gray-800 mb-1">{item.nombre}</h2>
//                       <div className="text-sm text-gray-600 mb-3">
//                         Precio: ${Number(itemPrecio).toFixed(2)}
//                       </div>
                      
//                       {isConfigurable ? (
//                         <BotonRestaurante
//                           label="Configurar"
//                           onClick={(e) => {
//                             e.stopPropagation()
//                             handleOpenConfigurableModal(item.id)
//                           }}
//                         />
//                       ) : (
//                         <div className="flex items-center gap-2 my-2">
//                           <button
//                             className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-gray-700 border border-gray-300 shadow-sm hover:bg-gray-100 transition-colors"
//                             onClick={(e) => {
//                               e.stopPropagation()
//                               handleCantidad(convertirAItemPedido(item), -1)
//                             }}
//                           >
//                             <Minus size={16} />
//                           </button>
//                           <div className="w-10 text-center font-semibold text-lg">{cantidadEnCarrito}</div>
//                           <button
//                             className="w-8 h-8 flex items-center justify-center rounded-full bg-orange-500 text-white shadow-sm hover:bg-orange-600 transition-colors"
//                             onClick={(e) => {
//                               e.stopPropagation()
//                               handleAddToPedido(convertirAItemPedido(item))
//                             }}
//                           >
//                             <Plus size={16} />
//                           </button>
//                         </div>
//                       )}
                      
//                       {(cantidadEnCarrito > 0 || isConfigurable) && (
//                         <textarea
//                           className="w-full border border-gray-300 rounded-lg p-2 text-sm resize-y mt-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
//                           placeholder="Nota (sin azúcar, etc.)"
//                           value={findNota(item.id)}
//                           onChange={(e) => handleNotaChange(item.id, e.target.value)}
//                         />
//                       )}
//                     </div>
//                   )
//                 })}
//               </section>
//             </div>
//           )}
//         </div>
//       </div>
//       <footer className="fixed bottom-0 left-0 right-0 p-6 bg-white shadow-lg flex justify-between items-center z-10">
//         <div className="text-xl font-semibold text-gray-900">
//           TOTAL: ${total.toFixed(2)}
//         </div>
//         <BotonRestaurante label={isEditing ? 'Guardar Cambios' : `Generar Pedido (${readyCount} ítems)`} onClick={handleGenerarPedido} />
//       </footer>
//       {(loading || loadingPedidos) && <Spinner />}
//       {showConfigurableModal && (
//         <ModalConfigurable
//           producto={productoConfigurable}
//           onClose={() => setShowConfigurableModal(false)}
//           onAdd={handleAddToPedido}
//         />
//       )}
//     </>
//   )
// }