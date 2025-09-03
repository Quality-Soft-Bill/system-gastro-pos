'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Minus, Plus, MapPin, User, Phone } from 'lucide-react'
import { useMesasStore, IMesasLibres } from '@/stores/mesasStore'
import { usePedidosStore } from '@/stores/pedidosStore'
import { useProductosStore, IProductoConfigurableCompleto, Producto } from '@/stores/productosStore'
import { IPedidos } from '@/types/models'
import BotonRestaurante from '@/components/ui/Boton'
import Spinner from '@/components/feedback/Spinner'
import { FONDO } from '@/styles/colors'
import { toast } from "react-hot-toast"

export interface CrearPedidoItem {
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

const convertirAItemPedido = (producto: Producto): CrearPedidoItem => {
  return {
    id: producto.id,
    nombre: producto.nombre,
    precio: Number(producto.precio),
    cantidad: 1,
    tipo: 'simple',
    nota: '',
  }
}

export default function MeseroDashboard() {
  const router = useRouter()
  const [currentView, setCurrentView] = useState('dashboard') 
  
  // -- CORRECCIÓN 1: Se agrega 'mesasLibres' a la desestructuración
  const { fetchMesas, mesas, mesasLibres, loading: loadingMesas } = useMesasStore()
  const { traerPedidos, pedidos, loading: loadingPedidos, traerPedidoPorId, crearPedido, actualizarPedido } = usePedidosStore()

  const [searchMesaTerm, setSearchMesaTerm] = useState('')
  const { traerCategorias, categorias, traerProductos, productos, loading: loadingProductos, traerProductoConfigurable } = useProductosStore()
  const [pedidoItems, setPedidoItems] = useState<CrearPedidoItem[]>([])
  const [total, setTotal] = useState(0)
  const [infoPedido, setInfoPedido] = useState<IFormPedidos>({
    origen: 'MESA', 
    telefono: '',
    nombre: '',
    direccion: '',
    idOrdenExterna: '',
    mesa: '',
  })
  const [errors, setErrors] = useState({ origen: false, telefono: false, direccion: false, nombre: false, idOrdenExterna: false, mesa: false })
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCat, setActiveCat] = useState('')
  const [showConfigurableModal, setShowConfigurableModal] = useState(false)
  const [productoConfigurable, setProductoConfigurable] = useState<IProductoConfigurableCompleto | null>(null)
  const [loadingInitialData, setLoadingInitialData] = useState(false)
  const [currentPedidoId, setCurrentPedidoId] = useState<string | null>(null)

  useEffect(() => {
    fetchMesas()
    traerPedidos()
  }, [fetchMesas, traerPedidos])

  useEffect(() => {
    if (currentView !== 'dashboard') {
      traerCategorias()
      traerProductos()
    }
  }, [currentView, traerCategorias, traerProductos])

  useEffect(() => {
    const fetchPedidoData = async () => {
        if (currentView === 'editar' && currentPedidoId) {
          setLoadingInitialData(true);
          const pedidoCompleto = await traerPedidoPorId?.(currentPedidoId);
        if (pedidoCompleto) {
          setInfoPedido({
            origen: pedidoCompleto.tipo_pedido,
            telefono: pedidoCompleto.cliente_telefono || '',
            nombre: pedidoCompleto.cliente_nombre || '',
            direccion: pedidoCompleto.cliente_direccion || '',
            idOrdenExterna: (pedidoCompleto as any).idOrdenExterna || '', 
            mesa: pedidoCompleto.mesa_id || '',
          });
          const items = pedidoCompleto.pedidoItems.map((item: any) => {
              const nombreProducto = item.producto?.nombre || 'Producto Desconocido';
              const precioProducto = Number(item.producto?.precio) || 0;
              const tipo: 'simple' | 'configurable' = item.producto_configurable_id ? 'configurable' : 'simple';

            return {
                id: item.producto_id,
                nombre: nombreProducto,
                precio: precioProducto,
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
          setLoadingInitialData(false);
      }
    };
    fetchPedidoData();
  }, [currentView, currentPedidoId, traerPedidoPorId]);

  // -- CORRECCIÓN 2: Se reemplaza la lógica de 'todasLasMesas' para que use el array 'mesas' completo
  const mesasConEstado = useMemo(() => {
    if (!mesas || mesas.length === 0) {
        return []
    }
    const mesasOcupadasIds = new Set(pedidos.map(p => p.mesa_id));
    return mesas.map(mesa => ({
        ...mesa,
        estado: mesasOcupadasIds.has(mesa.id) ? 'ocupada' : 'libre'
    }));
  }, [mesas, pedidos]);

  // El `filteredMesas` ya no es necesario, se puede eliminar si no se usa
  const filteredItems = useMemo(() => {
    if (searchTerm) {
      return productos.filter(item => item.nombre.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    return productos.filter(it => 'categoria' in it && it.categoria === activeCat);
  }, [productos, activeCat, searchTerm]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInfoPedido((prev) => ({ ...prev, [name]: value }));
  };

  const handleCantidad = (item: CrearPedidoItem, delta: number) => {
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

  const handleAddToPedido = (newPedidoItem: CrearPedidoItem) => {
    setPedidoItems((prev) => {
      const existing = prev.find((p) => p.id === newPedidoItem.id)
      if (existing && newPedidoItem.tipo === 'simple') {
        return prev.map((p) => (p.id === newPedidoItem.id ? { ...p, cantidad: p.cantidad + 1 } : p))
      }
      return [...prev, { ...newPedidoItem, cantidad: 1 }]
    })
  }

  const findCantidad = (id: string) => pedidoItems.find((p) => p.id === id)?.cantidad || 0
  const findNota = (id: string) => pedidoItems.find((p) => p.id === id)?.nota || ''

  const handleGenerarPedido = () => {
    const isEditing = currentView === 'editar'
    const newErrors = { origen: false, telefono: false, direccion: false, nombre: false, idOrdenExterna: false, mesa: false }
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
    if (infoPedido.origen === 'MESA' && !infoPedido.mesa) {
      newErrors.mesa = true
      toast.error('Número de mesa es requerido')
      valid = false
    }
    setErrors(newErrors)
    if (!valid || pedidoItems.length === 0) {
      if (pedidoItems.length === 0) toast.error('Agrega al menos un producto al pedido')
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
      ...(isEditing && currentPedidoId ? { id: currentPedidoId } : {}),
    }
    if (isEditing) {
      actualizarPedido(pedido)
    } else {
      crearPedido(pedido)
    }
    handleCancel()
  }

  const startCrearPedido = (mesaId: string) => {
    if (pedidos.some(p => p.mesa_id === mesaId)) {
      toast.error('Esta mesa ya está ocupada. Por favor, edite el pedido existente o seleccione otra mesa.');
      return;
    }
    setInfoPedido({ ...infoPedido, mesa: mesaId, origen: 'MESA' })
    setCurrentView('crear')
  }

  const startEditarPedido = (pedidoId: string) => {
    setCurrentPedidoId(pedidoId)
    setCurrentView('editar')
  }

  const handleCancel = () => {
    setPedidoItems([])
    setInfoPedido({ origen: 'MESA', telefono: '', nombre: '', direccion: '', idOrdenExterna: '', mesa: '' })
    setCurrentPedidoId(null)
    setCurrentView('dashboard')
  }

  if (loadingMesas || loadingPedidos || loadingProductos || loadingInitialData) {
    return <Spinner />
  }

  if (currentView === 'dashboard') {
    return (
      <div className="min-h-screen p-6 font-lato" style={{ backgroundColor: FONDO }}>
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Panel del Mesero</h1>
        <section className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Mesas del Restaurante</h2>
          <div className="relative w-full mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar mesa por nombre..."
              value={searchMesaTerm}
              onChange={(e) => setSearchMesaTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200"
            />
          </div>
          {/* -- CORRECCIÓN 3 y 4: Se usa la nueva variable 'mesasConEstado' en lugar de 'todasLasMesas' */}
          {mesasConEstado.length === 0 ? (
            <div className="text-center text-gray-500 p-4">
              <p>No hay mesas registradas.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {mesasConEstado
                .filter(mesa => mesa.numero.toLowerCase().includes(searchMesaTerm.toLowerCase()))
                .map((mesa) => {
                  const isOcupada = mesa.estado === 'ocupada';
                  const colorClass = isOcupada ? 'bg-orange-500 text-white' : 'bg-green-500 text-white';
                  const hoverClass = isOcupada ? '' : 'hover:bg-green-600';
                  return (
                    <button
                      key={mesa.id}
                      className={`
                        flex flex-col items-center justify-center p-6 rounded-xl shadow-md transition-transform transform hover:scale-105
                        ${colorClass} ${hoverClass}
                      `}
                      onClick={() => startCrearPedido(mesa.id)}
                    >
                      <img src="/mesa.svg" alt="Mesa" width={60} height={60} className="invert" />
                      <span className="mt-2 text-lg font-semibold">{mesa.numero}</span>
                      <span className="mt-1 text-sm font-medium">{isOcupada ? 'Ocupada' : 'Libre'}</span>
                    </button>
                  );
                })}
            </div>
          )}
        </section>
        <section className="bg-white rounded-2xl shadow-xl p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Pedidos en curso</h2>
          {pedidos.length === 0 ? (
            <div className="text-center text-gray-500 p-4">
              <p>No hay pedidos pendientes en este momento.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pedidos.map((pedido: IPedidos) => (
                <div
                  key={pedido.id}
                  className="
                    flex flex-col sm:flex-row justify-between items-start sm:items-center
                    p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200
                  "
                >
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">Pedido para la mesa: {pedido.mesa_numero || 'N/A'}</h3>
                    <p className="text-sm text-gray-600">ID de Pedido: {pedido.id}</p>
                    <p className="text-sm font-semibold mt-1">Total: ${Number(pedido.total_estimado).toFixed(2)}</p>
                  </div>
                  <BotonRestaurante
                    label="Ver y Editar"
                    onClick={() => startEditarPedido(pedido.id)}
                    className="mt-4 sm:mt-0"
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  } else {
    return (
      <div className="min-h-screen p-6 font-lato flex flex-col gap-8" style={{ backgroundColor: FONDO }}>
        <button onClick={handleCancel} className="flex items-center gap-2 text-gray-700 hover:text-orange-500 transition-colors self-start">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-left"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          Volver
        </button>
        <div className="flex flex-col lg:flex-row w-full gap-8">
          <div className="flex-grow flex flex-col w-full lg:w-3/4">
            <h1 className="text-2xl font-semibold text-gray-900 m-0 text-center lg:text-left mb-6">
              {currentView === 'editar' ? 'Actualizando' : 'Creando'} Pedido para Mesa {infoPedido.mesa}
            </h1>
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
                  className={`py-2 px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors duration-200 ease-in-out flex-shrink-0 ${activeCat === cat.nombre ? 'bg-orange-500 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-300'}`}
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
                    onClick={() => handleAddToPedido(convertirAItemPedido(item))}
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
          <div className="flex-shrink-0 w-full lg:w-1/4 bg-white rounded-2xl shadow-xl p-6 h-fit">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Resumen del Pedido</h2>
            <div className="space-y-4 max-h-[50vh] overflow-y-auto mb-4">
              {pedidoItems.length === 0 ? (
                <div className="text-gray-500 text-center">Agregue productos para ver el resumen.</div>
              ) : (
                pedidoItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center border-b border-gray-200 pb-2 last:border-0">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">{item.nombre}</h3>
                      <p className="text-sm text-gray-600">Cantidad: {item.cantidad}</p>
                    </div>
                    <div className="font-semibold text-gray-900">${(item.precio * item.cantidad).toFixed(2)}</div>
                  </div>
                ))
              )}
            </div>
            <div className="text-2xl font-bold text-gray-900 text-right">TOTAL: ${total.toFixed(2)}</div>
            <BotonRestaurante 
              label={currentView === 'editar' ? 'Guardar Cambios' : `Generar Pedido`} 
              onClick={handleGenerarPedido} 
              className="mt-4 w-full"
            />
          </div>
        </div>
      </div>
    );
  }
}




// 'use client'

// import { useState, useEffect, useMemo } from 'react'
// import { useRouter } from 'next/navigation'
// import { Search, Minus, Plus, MapPin, User, Phone } from 'lucide-react'
// import { useMesasStore, IMesasLibres } from '@/stores/mesasStore'
// import { usePedidosStore } from '@/stores/pedidosStore'
// import { useProductosStore, IProductoConfigurableCompleto, Producto } from '@/stores/productosStore'
// import { IPedidos } from '@/types/models'
// import BotonRestaurante from '@/components/ui/Boton'
// import Spinner from '@/components/feedback/Spinner'
// import { FONDO } from '@/styles/colors'
// import { toast } from "react-hot-toast"
// export interface CrearPedidoItem {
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
// const convertirAItemPedido = (producto: Producto): CrearPedidoItem => {
//   return {
//     id: producto.id,
//     nombre: producto.nombre,
//     precio: Number(producto.precio),
//     cantidad: 1,
//     tipo: 'simple',
//     nota: '',
//   }
// }
// export default function MeseroDashboard() {
//   const router = useRouter()
//   const [currentView, setCurrentView] = useState('dashboard') 
//   const { traerMesasLibres, mesasLibres, loading: loadingMesas } = useMesasStore()
//   const { traerPedidos, pedidos, loading: loadingPedidos, traerPedidoPorId } = usePedidosStore()
//   const [searchMesaTerm, setSearchMesaTerm] = useState('')
//   const { traerCategorias, categorias, traerProductos, productos, loading: loadingProductos, traerProductoConfigurable } = useProductosStore()
//   const { crearPedido, actualizarPedido } = usePedidosStore()
//   const [pedidoItems, setPedidoItems] = useState<CrearPedidoItem[]>([])
//   const [total, setTotal] = useState(0)
//   const [infoPedido, setInfoPedido] = useState<IFormPedidos>({
//     origen: 'MESA', 
//     telefono: '',
//     nombre: '',
//     direccion: '',
//     idOrdenExterna: '',
//     mesa: '',
//   })
//   const [errors, setErrors] = useState({ origen: false, telefono: false, direccion: false, nombre: false, idOrdenExterna: false, mesa: false })
//   const [searchTerm, setSearchTerm] = useState('')
//   const [activeCat, setActiveCat] = useState('')
//   const [showConfigurableModal, setShowConfigurableModal] = useState(false)
//   const [productoConfigurable, setProductoConfigurable] = useState<IProductoConfigurableCompleto | null>(null)
//   const [loadingInitialData, setLoadingInitialData] = useState(false)
//   const [currentPedidoId, setCurrentPedidoId] = useState<string | null>(null)
//   useEffect(() => {
//     traerMesasLibres()
//     traerPedidos()
//   }, [traerMesasLibres, traerPedidos])
//   useEffect(() => {
//     if (currentView !== 'dashboard') {
//       traerCategorias()
//       traerProductos()
//     }
//   }, [currentView, traerCategorias, traerProductos])
// useEffect(() => {
//     const fetchPedidoData = async () => {
//         if (currentView === 'editar' && currentPedidoId) {
//             setLoadingInitialData(true);
//             const pedidoCompleto = await traerPedidoPorId?.(currentPedidoId);
//         if (pedidoCompleto) {
//           setInfoPedido({
//             origen: pedidoCompleto.tipo_pedido,
//             telefono: pedidoCompleto.cliente_telefono || '',
//             nombre: pedidoCompleto.cliente_nombre || '',
//             direccion: pedidoCompleto.cliente_direccion || '',
//             idOrdenExterna: (pedidoCompleto as any).idOrdenExterna || '', 
//             mesa: pedidoCompleto.mesa_id || '',
//           });
//          const items = pedidoCompleto.pedidoItems.map((item: any) => {
//                     const nombreProducto = item.producto?.nombre || 'Producto Desconocido';
//                     const precioProducto = Number(item.producto?.precio) || 0;
//                     const tipo: 'simple' | 'configurable' = item.producto_configurable_id ? 'configurable' : 'simple';

//             return {
//                         id: item.producto_id,
//                         nombre: nombreProducto,
//                         precio: precioProducto,
//                         cantidad: item.cantidad,
//                         nota: item.notas_item || '',
//                         tipo: tipo,
//                         opcionesSeleccionadas: item.configuracion_json ? JSON.parse(item.configuracion_json) : [],
//                     };
//                 });
//                 setPedidoItems(items);
//             } else {
//                 toast.error('No se pudo cargar el pedido. Por favor, intente de nuevo.');
//             }
//             setLoadingInitialData(false);
//         }
//     };
//     fetchPedidoData();
// }, [currentView, currentPedidoId, traerPedidoPorId]);
//   const filteredMesas = useMemo(() => {
//     if (!searchMesaTerm) {
//       return mesasLibres
//     }
//     return mesasLibres.filter((mesa: IMesasLibres) => mesa.nombre.toLowerCase().includes(searchMesaTerm.toLowerCase()))
//   }, [mesasLibres, searchMesaTerm])
//   const filteredItems = useMemo(() => {
//     if (searchTerm) {
//       return productos.filter(item => item.nombre.toLowerCase().includes(searchTerm.toLowerCase()));
//     }
//     return productos.filter(it => 'categoria' in it && it.categoria === activeCat);
//   }, [productos, activeCat, searchTerm]);
//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     setInfoPedido((prev) => ({ ...prev, [name]: value }));
//   };
//   const handleCantidad = (item: CrearPedidoItem, delta: number) => {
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
//   const handleAddToPedido = (newPedidoItem: CrearPedidoItem) => {
//     setPedidoItems((prev) => {
//       const existing = prev.find((p) => p.id === newPedidoItem.id)
//       if (existing && newPedidoItem.tipo === 'simple') {
//         return prev.map((p) => (p.id === newPedidoItem.id ? { ...p, cantidad: p.cantidad + 1 } : p))
//       }
//       return [...prev, { ...newPedidoItem, cantidad: 1 }]
//     })
//   }
//   const findCantidad = (id: string) => pedidoItems.find((p) => p.id === id)?.cantidad || 0
//   const findNota = (id: string) => pedidoItems.find((p) => p.id === id)?.nota || ''
//   const handleGenerarPedido = () => {
//     const isEditing = currentView === 'editar'
//     const newErrors = { origen: false, telefono: false, direccion: false, nombre: false, idOrdenExterna: false, mesa: false }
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
//     if (infoPedido.origen === 'MESA' && !infoPedido.mesa) {
//       newErrors.mesa = true
//       toast.error('Número de mesa es requerido')
//       valid = false
//     }
//     setErrors(newErrors)
//     if (!valid || pedidoItems.length === 0) {
//       if (pedidoItems.length === 0) toast.error('Agrega al menos un producto al pedido')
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
//       ...(isEditing && currentPedidoId ? { id: currentPedidoId } : {}),
//     }
//     if (isEditing) {
//       actualizarPedido(pedido)
//     } else {
//       crearPedido(pedido)
//     }
//     handleCancel()
//   }
//   const startCrearPedido = (mesaId: string) => {
//     if (pedidos.some(p => p.mesa_id === mesaId)) {
//         toast.error('Esta mesa ya está ocupada. Por favor, edite el pedido existente o seleccione otra mesa.');
//         return;
//     }
//     setInfoPedido({ ...infoPedido, mesa: mesaId, origen: 'MESA' })
//     setCurrentView('crear')
//   }
//   const startEditarPedido = (pedidoId: string) => {
//     setCurrentPedidoId(pedidoId)
//     setCurrentView('editar')
//   }
//   const handleCancel = () => {
//     setPedidoItems([])
//     setInfoPedido({ origen: 'MESA', telefono: '', nombre: '', direccion: '', idOrdenExterna: '', mesa: '' })
//     setCurrentPedidoId(null)
//     setCurrentView('dashboard')
//   }
//   const mesasOcupadasIds = useMemo(() => new Set(pedidos.map(p => p.mesa_id)), [pedidos]);
//   const todasLasMesas = useMemo(() => {
//     const mesasConEstado = [...mesasLibres.map(mesa => ({ ...mesa, estado: 'libre' }))];
//     const mesasOcupadasUnicas = new Map();
//     pedidos.forEach(p => {
//         if (p.mesa_id) {
//             mesasOcupadasUnicas.set(p.mesa_id, {
//                 id: p.mesa_id,
//                 nombre: p.mesa_numero || 'Mesa Desconocida',
//                 estado: 'ocupada'
//             });
//         }
//     });
//     mesasOcupadasUnicas.forEach(mesa => {
//         if (!mesasLibres.some(m => m.id === mesa.id)) {
//             mesasConEstado.push(mesa);
//         } else {
//             const index = mesasConEstado.findIndex(m => m.id === mesa.id);
//             if (index > -1) {
//                 mesasConEstado[index].estado = 'ocupada';
//             }
//         }
//     });
//     return mesasConEstado;
// }, [mesasLibres, pedidos]);
//   if (loadingMesas || loadingPedidos || loadingProductos || loadingInitialData) {
//     return <Spinner />
//   }
//   if (currentView === 'dashboard') {
//     return (
//       <div className="min-h-screen p-6 font-lato" style={{ backgroundColor: FONDO }}>
//         <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Panel del Mesero</h1>
//         <section className="bg-white rounded-2xl shadow-xl p-6 mb-8">
//           <h2 className="text-xl font-semibold text-gray-800 mb-4">Mesas del Restaurante</h2>
//           <div className="relative w-full mb-4">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//             <input
//               type="text"
//               placeholder="Buscar mesa por nombre..."
//               value={searchMesaTerm}
//               onChange={(e) => setSearchMesaTerm(e.target.value)}
//               className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200"
//             />
//           </div>
//           {todasLasMesas.length === 0 ? (
//             <div className="text-center text-gray-500 p-4">
//               <p>No hay mesas registradas.</p>
//             </div>
//           ) : (
//             <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
//               {todasLasMesas
//                 .filter(mesa => mesa.nombre.toLowerCase().includes(searchMesaTerm.toLowerCase()))
//                 .map((mesa) => {
//                   const isOcupada = mesa.estado === 'ocupada';
//                   const colorClass = isOcupada ? 'bg-orange-500 text-white' : 'bg-green-500 text-white';
//                   const hoverClass = isOcupada ? '' : 'hover:bg-green-600';
//                   return (
//                     <button
//                       key={mesa.id}
//                       className={`
//                         flex flex-col items-center justify-center p-6 rounded-xl shadow-md transition-transform transform hover:scale-105
//                         ${colorClass} ${hoverClass}
//                       `}
//                       onClick={() => startCrearPedido(mesa.id)}
//                     >
//                       <img src="/mesa.svg" alt="Mesa" width={60} height={60} className="invert" />
//                       <span className="mt-2 text-lg font-semibold">{mesa.nombre}</span>
//                       <span className="mt-1 text-sm font-medium">{isOcupada ? 'Ocupada' : 'Libre'}</span>
//                     </button>
//                   );
//                 })}
//             </div>
//           )}
//         </section>
//         <section className="bg-white rounded-2xl shadow-xl p-6">
//           <h2 className="text-xl font-semibold text-gray-800 mb-4">Pedidos en curso</h2>
//           {pedidos.length === 0 ? (
//             <div className="text-center text-gray-500 p-4">
//               <p>No hay pedidos pendientes en este momento.</p>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {pedidos.map((pedido: IPedidos) => (
//                 <div
//                   key={pedido.id}
//                   className="
//                     flex flex-col sm:flex-row justify-between items-start sm:items-center
//                     p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200
//                   "
//                 >
//                   <div>
//                     <h3 className="text-lg font-bold text-gray-800">Pedido para la mesa: {pedido.mesa_numero || 'N/A'}</h3>
//                     <p className="text-sm text-gray-600">ID de Pedido: {pedido.id}</p>
//                     <p className="text-sm font-semibold mt-1">Total: ${Number(pedido.total_estimado).toFixed(2)}</p>
//                   </div>
//                   <BotonRestaurante
//                     label="Ver y Editar"
//                     onClick={() => startEditarPedido(pedido.id)}
//                     className="mt-4 sm:mt-0"
//                   />
//                 </div>
//               ))}
//             </div>
//           )}
//         </section>
//       </div>
//     );
//   } else {
//     return (
//       <div className="min-h-screen p-6 font-lato flex flex-col gap-8" style={{ backgroundColor: FONDO }}>
//         <button onClick={handleCancel} className="flex items-center gap-2 text-gray-700 hover:text-orange-500 transition-colors self-start">
//           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-left"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
//           Volver
//         </button>
//         <div className="flex flex-col lg:flex-row w-full gap-8">
//           <div className="flex-grow flex flex-col w-full lg:w-3/4">
//             <h1 className="text-2xl font-semibold text-gray-900 m-0 text-center lg:text-left mb-6">
//               {currentView === 'editar' ? 'Actualizando' : 'Creando'} Pedido para Mesa {infoPedido.mesa}
//             </h1>
//             <div className="relative w-full mb-4">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//               <input
//                 type="text"
//                 placeholder="Buscar productos por nombre..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
//               />
//             </div>
//             <nav className="flex items-center justify-start gap-2 my-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
//               {categorias.map((cat: { id: string; nombre: string }) => (
//                 <button
//                   key={cat.id}
//                   className={`py-2 px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors duration-200 ease-in-out flex-shrink-0 ${activeCat === cat.nombre ? 'bg-orange-500 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-300'}`}
//                   onClick={() => setActiveCat(cat.nombre)}
//                 >
//                   {cat.nombre}
//                 </button>
//               ))}
//             </nav>
//             <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
//               {filteredItems.map((item) => {
//                 const isConfigurable = item.tipo === 'configurable'
//                 const itemPrecio = isConfigurable ? item.precio_base : item.precio
//                 const cantidadEnCarrito = findCantidad(item.id)
//                 return (
//                   <div
//                     key={item.id}
//                     className="
//                       border border-gray-200 rounded-xl p-4 bg-white shadow-md flex flex-col items-center text-center cursor-pointer transition-transform transform hover:scale-105 hover:shadow-lg
//                     "
//                     onClick={() => handleAddToPedido(convertirAItemPedido(item))}
//                   >
//                     <h2 className="text-lg font-bold text-gray-800 mb-1">{item.nombre}</h2>
//                     <div className="text-sm text-gray-600 mb-3">
//                       Precio: ${Number(itemPrecio).toFixed(2)}
//                     </div>
//                     {isConfigurable ? (
//                       <BotonRestaurante
//                         label="Configurar"
//                         onClick={(e) => {
//                           e.stopPropagation()
//                         }}
//                       />
//                     ) : (
//                       <div className="flex items-center gap-2 my-2">
//                         <button
//                           className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-gray-700 border border-gray-300 shadow-sm hover:bg-gray-100 transition-colors"
//                           onClick={(e) => {
//                             e.stopPropagation()
//                             handleCantidad(convertirAItemPedido(item), -1)
//                           }}
//                         >
//                           <Minus size={16} />
//                         </button>
//                         <div className="w-10 text-center font-semibold text-lg">{cantidadEnCarrito}</div>
//                         <button
//                           className="w-8 h-8 flex items-center justify-center rounded-full bg-orange-500 text-white shadow-sm hover:bg-orange-600 transition-colors"
//                           onClick={(e) => {
//                             e.stopPropagation()
//                             handleAddToPedido(convertirAItemPedido(item))
//                           }}
//                         >
//                           <Plus size={16} />
//                         </button>
//                       </div>
//                     )}
//                     {(cantidadEnCarrito > 0 || isConfigurable) && (
//                       <textarea
//                         className="w-full border border-gray-300 rounded-lg p-2 text-sm resize-y mt-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
//                         placeholder="Nota (sin azúcar, etc.)"
//                         value={findNota(item.id)}
//                         onChange={(e) => handleNotaChange(item.id, e.target.value)}
//                       />
//                     )}
//                   </div>
//                 )
//               })}
//             </section>
//           </div>
//           <div className="flex-shrink-0 w-full lg:w-1/4 bg-white rounded-2xl shadow-xl p-6 h-fit">
//             <h2 className="text-xl font-semibold text-gray-800 mb-4">Resumen del Pedido</h2>
//             <div className="space-y-4 max-h-[50vh] overflow-y-auto mb-4">
//               {pedidoItems.length === 0 ? (
//                 <div className="text-gray-500 text-center">Agregue productos para ver el resumen.</div>
//               ) : (
//                 pedidoItems.map((item) => (
//                   <div key={item.id} className="flex justify-between items-center border-b border-gray-200 pb-2 last:border-0">
//                     <div>
//                       <h3 className="text-lg font-bold text-gray-800">{item.nombre}</h3>
//                       <p className="text-sm text-gray-600">Cantidad: {item.cantidad}</p>
//                     </div>
//                     <div className="font-semibold text-gray-900">${(item.precio * item.cantidad).toFixed(2)}</div>
//                   </div>
//                 ))
//               )}
//             </div>
//             <div className="text-2xl font-bold text-gray-900 text-right">TOTAL: ${total.toFixed(2)}</div>
//             <BotonRestaurante 
//               label={currentView === 'editar' ? 'Guardar Cambios' : `Generar Pedido`} 
//               onClick={handleGenerarPedido} 
//               className="mt-4 w-full"
//             />
//           </div>
//         </div>
//       </div>
//     );
//   }
// }
