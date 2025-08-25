// import { useLayoutEffect, useState, useEffect } from 'react';
// import { FONDO, ORANGE } from '../../../styles/colors';
// import { ArrowLeft, RefreshCcw, X } from 'lucide-react';
// import SimpleSelect from '../../../components/SimpleSelect';
// import InputField from '../../../components/InputField';
// import { useProductosStore, IProductoConfigurableCompleto, Producto } from '../../../stores/productosStore';
// import { toast } from 'sonner';
// import { usePedidosStore, IPedidos } from '../../../stores/pedidosStore';
// import { useMesasStore, IMesasLibres } from '../../../stores/mesasStore';
// import OrangeButton from '../../../components/';
// import Spinner from "../../../components/feedback/Spinner";


// interface PedidoItem {
//   id: string;
//   nombre: string;
//   precio: number;
//   cantidad: number;
//   nota?: string;
//   categoria?: string;
//   tipo?: 'simple' | 'configurable';
//   opcionesSeleccionadas?: { nombreOpcion: string; valor: string; precio: number }[];
// }

// export interface IFormPedidos {
//   id?: string;
//   origen: string;
//   telefono: string;
//   nombre: string;
//   direccion: string;
//   idOrdenExterna: string;
//   mesa: string;
//   productos: {
//     id: string;
//     nombre: string;
//     cantidad: number;
//     precio: number;
//     nota?: string;
//     opciones?: any;
//   }[];
//   total: number;
// }

// const tiposDeOrigen = [
//   { id: 'MESA', nombre: 'Local' },
//   { id: 'DOMICILIO', nombre: 'A Domicilio' },
//   { id: 'PARA_LLEVAR', nombre: 'Para llevar' },
// ];

// const containerStyle: React.CSSProperties = {
//   minHeight: '100vh',
//   backgroundColor: FONDO,
//   fontFamily: 'Lato, sans-serif',
//   padding: 32,
//   boxSizing: 'border-box',
// };

// // ... (Estilos CSS en línea se mantienen igual) ...

// interface ModalConfigurableProps {
//   producto: IProductoConfigurableCompleto | null;
//   onClose: () => void;
//   onAdd: (item: PedidoItem) => void;
// }

// const ModalConfigurable = ({ producto, onClose, onAdd }: ModalConfigurableProps) => {
//   if (!producto) {
//     return <Spinner />;
//   }

//   const [selectedOptions, setSelectedOptions] = useState<Record<string, any>>(() => {
//     const initialState: Record<string, any> = {};
//     producto.opciones.forEach((opcion) => {
//       initialState[opcion.id] = opcion.es_multiple ? [] : null;
//     });
//     return initialState;
//   });

//   const handleOptionChange = (optionId: string, valor: any) => {
//     const opcion = producto.opciones.find((opt) => opt.id === optionId);
//     if (!opcion) return;

//     if (opcion.es_multiple) {
//       setSelectedOptions((prev) => {
//         const currentValues = prev[optionId] || [];
//         const isSelected = currentValues.some((v: any) => v.id === valor.id);
//         const newValues = isSelected
//           ? currentValues.filter((v: any) => v.id !== valor.id)
//           : [...currentValues, valor];
//         return {
//           ...prev,
//           [opcion.id]: newValues,
//         };
//       });
//     } else {
//       setSelectedOptions((prev) => ({
//         ...prev,
//         [opcion.id]: valor,
//       }));
//     }
//   };

//   const calculatePrice = () => {
//     let finalPrice = Number(producto.precio_base);
//     Object.values(selectedOptions).forEach((optionValue: any) => {
//       if (Array.isArray(optionValue)) {
//         optionValue.forEach((v: any) => (finalPrice += Number(v.precios?.[0]?.precio || 0)));
//       } else if (optionValue) {
//         finalPrice += Number(optionValue.precios?.[0]?.precio || 0);
//       }
//     });
//     return finalPrice;
//   };

//   const handleAddToOrder = () => {
//     const finalPrice = calculatePrice();
//     const opcionesSeleccionadas = Object.values(selectedOptions).flatMap((optionValue: any) => {
//       if (Array.isArray(optionValue)) {
//         return optionValue.map((v: any) => ({
//           nombreOpcion: v.configuracion_opcion_id,
//           valor: v.nombre,
//           precio: Number(v.precios?.[0]?.precio || 0),
//         }));
//       } else if (optionValue) {
//         return [
//           {
//             nombreOpcion: optionValue.configuracion_opcion_id,
//             valor: optionValue.nombre,
//             precio: Number(optionValue.precios?.[0]?.precio || 0),
//           },
//         ];
//       }
//       return [];
//     });
//     const newPedidoItem: PedidoItem = {
//       id: producto.id,
//       nombre: producto.nombre,
//       precio: finalPrice,
//       cantidad: 1,
//       tipo: 'configurable',
//       opcionesSeleccionadas,
//     };
//     onAdd(newPedidoItem);
//     onClose();
//   };

//   return (
//     <div
//       style={{
//         position: 'fixed',
//         top: 0,
//         left: 0,
//         width: '100%',
//         height: '100%',
//         backgroundColor: 'rgba(0,0,0,0.5)',
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//         zIndex: 1000,
//       }}
//     >
//       <div
//         style={{
//           backgroundColor: '#fff',
//           padding: 24,
//           borderRadius: 12,
//           width: '500px',
//           maxHeight: '90vh',
//           overflowY: 'auto',
//           position: 'relative',
//         }}
//       >
//         <button
//           onClick={onClose}
//           style={{
//             position: 'absolute',
//             top: 12,
//             right: 12,
//             border: 'none',
//             background: 'none',
//             cursor: 'pointer',
//           }}
//         >
//           <X size={24} />
//         </button>
//         <h2 style={{ fontSize: 20, marginBottom: 8 }}>Configurar {producto.nombre}</h2>
//         <hr style={{ borderColor: '#e5e7eb', marginBottom: 16 }} />
//         <div style={{ padding: '0 8px' }}>
//           <h3>Precio base: ${Number(producto.precio_base).toFixed(2)}</h3>
//           {producto.opciones.map((opcion) => (
//             <div key={opcion.id} style={{ marginBottom: 16 }}>
//               <h4>{opcion.nombre}</h4>
//               {opcion.es_multiple ? (
//                 <div>
//                   {opcion.valores.map((valor: any) => (
//                     <div key={valor.id}>
//                       <input
//                         type="checkbox"
//                         id={valor.id}
//                         checked={selectedOptions[opcion.id]?.some((v: any) => v.id === valor.id) || false}
//                         onChange={() => handleOptionChange(opcion.id, valor)}
//                       />
//                       <label htmlFor={valor.id} style={{ marginLeft: 8 }}>
//                         {valor.nombre} (+${Number(valor.precios?.[0]?.precio || 0).toFixed(2)})
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <div>
//                   {opcion.valores.map((valor: any) => (
//                     <div key={valor.id}>
//                       <input
//                         type="radio"
//                         name={opcion.id}
//                         id={`${opcion.id}-${valor.id}`}
//                         checked={selectedOptions[opcion.id]?.id === valor.id}
//                         onChange={() => handleOptionChange(opcion.id, valor)}
//                       />
//                       <label htmlFor={`${opcion.id}-${valor.id}`} style={{ marginLeft: 8 }}>
//                         {valor.nombre} (+${Number(valor.precios?.[0]?.precio || 0).toFixed(2)})
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//         <div
//           style={{
//             display: 'flex',
//             justifyContent: 'space-between',
//             alignItems: 'center',
//             marginTop: 24,
//           }}
//         >
//           <button style={{
//               backgroundColor: ORANGE,
//               color: '#fff',
//               padding: '12px 24px',
//               fontSize: 16,
//               fontWeight: 600,
//               border: 'none',
//               borderRadius: 24,
//               cursor: 'pointer',
//               boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
//             }} onClick={handleAddToOrder}>
//             Agregar al pedido
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // Función auxiliar para convertir el tipo Producto a PedidoItem
// const convertirAItemPedido = (producto: Producto): PedidoItem => {
//   return {
//     id: producto.id,
//     nombre: producto.nombre,
//     precio: Number(producto.precio),
//     cantidad: 1, // La cantidad inicial es 1 al agregar
//     tipo: 'simple',
//     nota: '',
//   };
// };

// export default function CreacionDePedidos() {
//   const { mesa } = useParams<{ mesa?: string }>();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const pedidoEditado = location.state?.pedido as IPedidos | undefined;

//   const {
//     traerCategorias,
//     categorias,
//     traerProductos,
//     productos,
//     loading,
//     traerProductoConfigurable,
//   } = useProductosStore();
//   const { crearPedido, actualizarPedido, loading: loadingPedidos } = usePedidosStore();
//   const { traerMesas, mesas } = useMesasStore();

//   const [pedidoItems, setPedidoItems] = useState<PedidoItem[]>([]);
//   const [total, setTotal] = useState(0);
//   const [readyCount, setReadyCount] = useState(0);
//   const [activeCat, setActiveCat] = useState('');
//   const [infoPedido, setInfoPedido] = useState<IFormPedidos>({
//     origen: '',
//     telefono: '',
//     nombre: '',
//     direccion: '',
//     idOrdenExterna: '',
//     mesa: mesa || '',
//     productos: [],
//     total: 0
//   });

//   const isEditing = !!pedidoEditado;

//   const [errors, setErrors] = useState({
//     origen: false,
//     telefono: false,
//     direccion: false,
//     nombre: false,
//     idOrdenExterna: false,
//     mesa: false,
//   });

//   const [showConfigurableModal, setShowConfigurableModal] = useState(false);
//   const [productoConfigurable, setProductoConfigurable] = useState<IProductoConfigurableCompleto | null>(null);

//   useEffect(() => {
//     traerCategorias();
//     traerProductos();
//     traerMesas();
//   }, []);

//   useEffect(() => {
//     if (categorias.length > 0 && !activeCat) {
//       setActiveCat(categorias[0].nombre);
//     }
//   }, [categorias]);

//   // Manejar el estado de edición al cargar el componente
//   useEffect(() => {
//     if (pedidoEditado) {
//       const itemsFormateados = pedidoEditado.pedidoItems.map((item) => ({
//         id: item.id,
//         nombre: item.nombre,
//         precio: item.precio,
//         cantidad: item.cantidad,
//         nota: item.notas,
//         tipo: 'simple', // Asumiendo que los items en pedidos existentes son simples
//       }));
//       setPedidoItems(itemsFormateados);
//       setInfoPedido({
//         id: pedidoEditado.id,
//         origen: pedidoEditado.tipo_pedido,
//         telefono: pedidoEditado.cliente_telefono || '',
//         nombre: pedidoEditado.cliente_nombre || '',
//         direccion: pedidoEditado.cliente_direccion || '',
//         idOrdenExterna: pedidoEditado.notas || '',
//         mesa: pedidoEditado.mesa_id || '',
//         productos: [],
//         total: 0
//       });
//     }
//   }, [pedidoEditado]);

//   useEffect(() => {
//     const totalCount = pedidoItems.reduce((acc, cur) => acc + cur.cantidad * cur.precio, 0);
//     setTotal(totalCount);
//     setReadyCount(pedidoItems.length);
//   }, [pedidoItems]);

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     setInfoPedido((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleCantidad = (item: any, delta: number) => {
//     setPedidoItems((prev) => {
//       const existing = prev.find((p) => p.id === item.id);
//       if (existing) {
//         const updated = prev
//           .map((p) => (p.id === item.id ? { ...p, cantidad: Math.max(0, p.cantidad + delta) } : p))
//           .filter((p) => p.cantidad > 0);
//         return updated;
//       } else if (delta > 0) {
//         return [...prev, { ...item, cantidad: 1, nota: '' }];
//       }
//       return prev;
//     });
//   };

//   const handleNotaChange = (id: string, nota: string) => {
//     setPedidoItems((prev) => prev.map((p) => (p.id === id ? { ...p, nota } : p)));
//   };

//   const handleOpenConfigurableModal = async (id: string) => {
//     setProductoConfigurable(null);
//     setShowConfigurableModal(true);
//     const data = await traerProductoConfigurable(id);
//     setProductoConfigurable(data || null);
//   };

//   const handleAddToPedido = (newPedidoItem: PedidoItem) => {
//     setPedidoItems((prev) => {
//       const existing = prev.find((p) => p.id === newPedidoItem.id);
//       if (existing && newPedidoItem.tipo === 'simple') {
//         return prev.map((p) => (p.id === newPedidoItem.id ? { ...p, cantidad: p.cantidad + 1 } : p));
//       }
//       return [...prev, { ...newPedidoItem, cantidad: 1 }];
//     });
//   };

//   const handleGenerarPedido = () => {
//     const newErrors = {
//       origen: false,
//       telefono: false,
//       direccion: false,
//       nombre: false,
//       idOrdenExterna: false,
//       mesa: false,
//     };

//     let valid = true;

//     if (infoPedido.origen === '') {
//       newErrors.origen = true;
//       toast.error('Selecciona un origen');
//       valid = false;
//     }

//     if (infoPedido.origen === 'DOMICILIO') {
//       if (!infoPedido.telefono || infoPedido.telefono.replace(/\D/g, '').length < 7) {
//         newErrors.telefono = true;
//         toast.error('Teléfono debe tener al menos 7 dígitos');
//         valid = false;
//       }
//       if (!infoPedido.nombre) {
//         newErrors.nombre = true;
//         toast.error('Nombre es requerido');
//         valid = false;
//       }
//       if (!infoPedido.direccion) {
//         newErrors.direccion = true;
//         toast.error('Dirección es requerida');
//         valid = false;
//       }
//     }

//     if (infoPedido.origen === 'MESA') {
//       if (!infoPedido.mesa) {
//         newErrors.mesa = true;
//         toast.error('Número de mesa es requerido');
//         valid = false;
//       }
//     }

//     setErrors(newErrors);

//     if (!valid) return;

//     if (pedidoItems.length === 0) {
//       toast.error('Agrega al menos un producto al pedido');
//       return;
//     }

//     const payloadProductos = pedidoItems.map((item) => ({
//       id: item.id,
//       nombre: item.nombre,
//       cantidad: item.cantidad,
//       precio: item.precio,
//       nota: item.nota,
//       opciones: item.tipo === 'configurable' ? item.opcionesSeleccionadas : undefined,
//     }));

//     const pedido = {
//       ...infoPedido,
//       productos: payloadProductos,
//       total,
//     };

//     if (isEditing) {
//       actualizarPedido(pedido);
//       navigate('/pedidos');
//     } else {
//       crearPedido(pedido);
//       navigate('/pedidos');
//     }
//   };

//   const handleCancel = () => {
//     navigate(-1);
//   };

//   useLayoutEffect(() => {
//     document.title = `Mesa ${mesa ?? ''} – Hacer Pedido`;
//   }, [mesa]);

//   const items = productos.filter((it) => 'categoria' in it && it.categoria === activeCat);
//   const findCantidad = (id: string) => pedidoItems.find((p) => p.id === id)?.cantidad || 0;
//   const findNota = (id: string) => pedidoItems.find((p) => p.id === id)?.nota || '';

//   return (
//     <div style={containerStyle}>
//       <header style={{
//             display: 'flex',
//             justifyContent: 'space-between',
//             alignItems: 'center',
//             marginBottom: 24,
//             }}>
//         <ArrowLeft
//           size={24}
//           onClick={() => navigate('/pedidos')}
//           style={{ cursor: 'pointer', stroke: ORANGE }}
//         />
//         <h1 style={{ fontSize: 24, fontWeight: 700, color: '#333', margin: 0 }}>
//           {isEditing ? 'Actualizando' : 'Creando'} Pedido
//         </h1>
//         <div style={{
//             fontSize: 16,
//             fontWeight: 600,
//             color: '#333',
//             }}>
//           TOTAL: <span>${total.toFixed(2)}</span>
//         </div>
//       </header>

//       <div>
//         <SimpleSelect
//           label="Origen del pedido"
//           options={tiposDeOrigen}
//           placeholder="Seleccione una opción"
//           width="100%"
//           value={infoPedido.origen}
//           onChange={(value: string) => setInfoPedido((prev) => ({ ...prev, origen: value }))}
//           error={errors.origen}
//         />
//         {infoPedido.origen === 'DOMICILIO' && (
//           <>
//             <InputField
//               label="Telefono"
//               name="telefono"
//               value={infoPedido.telefono}
//               onChange={handleChange}
//               max={15}
//               min={7}
//               error={errors.telefono}
//             />
//             <InputField
//               label="Nombre"
//               name="nombre"
//               value={infoPedido.nombre}
//               onChange={handleChange}
//               error={errors.nombre}
//             />
//             <InputField
//               label="Direccion"
//               name="direccion"
//               value={infoPedido.direccion}
//               onChange={handleChange}
//               error={errors.direccion}
//             />
//           </>
//         )}
//         {infoPedido.origen === 'MESA' && (
//           <>
//             {mesas.length === 0 ? (
//               <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
//                 <h1 style={{ fontSize: 18, color: '#B91C1C', margin: 0 }}>No hay mesas disponibles</h1>
//                 <button
//                   onClick={() => {
//                     toast.success('Recargando..');
//                     traerMesas();
//                   }}
//                   style={{
//                     background: '#F3F4F6',
//                     border: '1px solid #D1D5DB',
//                     borderRadius: 8,
//                     padding: '6px 12px',
//                     display: 'flex',
//                     alignItems: 'center',
//                     gap: 6,
//                     cursor: 'pointer',
//                   }}
//                 >
//                   <RefreshCcw size={16} />
//                   Recargar
//                 </button>
//               </div>
//             ) : (
//               <SimpleSelect
//                 label="Mesa"
//                 options={mesas}
//                 value={infoPedido.mesa}
//                 onChange={(value: string) => setInfoPedido((prev) => ({ ...prev, mesa: value }))}
//                 error={errors.mesa}
//               />
//             )}
//           </>
//         )}
//         {['RAPPIFOODS', 'UBEREATS', 'DIDIFOODS', 'GLOVOFOODS'].includes(infoPedido.origen) && (
//           <InputField
//             label="Id orden externa"
//             name="idOrdenExterna"
//             value={infoPedido.idOrdenExterna}
//             onChange={handleChange}
//             error={errors.idOrdenExterna}
//           />
//         )}
//       </div>

//       <nav style={{
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             gap: 12,
//             marginBottom: 24,
//             overflowX: 'auto',
//             whiteSpace: 'nowrap',
//             padding: '8px 0',
//             scrollbarWidth: 'none',
//             msOverflowStyle: 'none',
//             }}>
//         {categorias.map((cat) => (
//           <button
//             key={cat.id}
//             style={{
//                 padding: '8px 16px',
//                 border: 'none',
//                 borderRadius: 20,
//                 fontSize: 14,
//                 cursor: 'pointer',
//                 transition: 'background-color 0.2s ease',
//                 flexShrink: 0,
//                 backgroundColor: activeCat === cat.nombre ? ORANGE : '#fff',
//                 color: activeCat === cat.nombre ? '#fff' : '#374151',
//                 border: activeCat === cat.nombre ? 'none' : '1px solid #D1D5DB'
//             }}
//             onClick={() => setActiveCat(cat.nombre)}
//           >
//             {cat.nombre}
//           </button>
//         ))}
//       </nav>

//       <section style={{
//             display: 'grid',
//             gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
//             gap: 24,
//             marginBottom: 24,
//             }}>
//         {items.map((item) => {
//           const isConfigurable = item.tipo === 'configurable';
//           const itemPrecio = isConfigurable ? item.precio_base : item.precio;

//           return (
//             <div
//               key={item.id}
//               onClick={() => !isConfigurable && handleAddToPedido(convertirAItemPedido(item))}
//               style={{
//                 border: '1px solid #ddd',
//                 borderRadius: '12px',
//                 padding: '16px',
//                 backgroundColor: '#fff',
//                 boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
//                 display: 'flex',
//                 flexDirection: 'column',
//                 alignItems: 'center',
//                 textAlign: 'center',
//               }}
//             >
//               <h2 style={{ fontSize: 18, fontWeight: 600, color: '#333' }}>{item.nombre}</h2>

//               {isConfigurable ? (
//                 <>
//                   <div style={{ fontSize: 14, color: '#555' }}>
//                     Precio desde: ${Number(itemPrecio).toFixed(2)}
//                   </div>
//                   <button
//                     style={{
//                         width: '100%',
//                         marginTop: '12px',
//                         padding: '8px 16px',
//                         backgroundColor: ORANGE,
//                         color: '#fff',
//                         border: 'none',
//                         borderRadius: '12px',
//                         fontSize: '14px',
//                         fontWeight: '600',
//                         cursor: 'pointer',
//                     }}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       handleOpenConfigurableModal(item.id);
//                     }}
//                   >
//                     Configurar
//                   </button>
//                 </>
//               ) : (
//                 <>
//                   <div style={{ fontSize: 14, color: '#555' }}>
//                     Precio: ${Number(item.precio).toFixed(2)}
//                   </div>
//                   <div style={{
//                         display: 'flex',
//                         alignItems: 'center',
//                         gap: 8,
//                         margin: '12px 0',
//                     }}>
//                     <button
//                       style={{
//                         padding: '4px 10px',
//                         border: `1px solid ${ORANGE}`,
//                         borderRadius: 12,
//                         backgroundColor: '#fff',
//                         cursor: 'pointer',
//                         fontSize: 14,
//                         fontWeight: 600,
//                         width: 32,
//                         height: 32,
//                         display: 'flex',
//                         justifyContent: 'center',
//                         alignItems: 'center'
//                       }}
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         handleCantidad(convertirAItemPedido(item), -1);
//                       }}
//                     >
//                       -
//                     </button>
//                     <div onClick={(e) => e.stopPropagation()}>
//                       <input
//                         type="number"
//                         min={0}
//                         value={findCantidad(item.id)}
//                         onChange={(e) => {
//                           e.stopPropagation();
//                           const cantidad = parseInt(e.target.value, 10) || 0;
//                           setPedidoItems((prev) => {
//                             const exists = prev.find((p) => p.id === item.id);
//                             if (exists) {
//                               return prev
//                                 .map((p) =>
//                                   p.id === item.id ? { ...p, cantidad: Math.max(0, cantidad) } : p
//                                 )
//                                 .filter((p) => p.cantidad > 0);
//                             } else if (cantidad > 0) {
//                               return [...prev, { ...convertirAItemPedido(item), cantidad, nota: '' }];
//                             }
//                             return prev;
//                           });
//                         }}
//                         style={{
//                             width: '80px',
//                             textAlign: 'center',
//                             padding: '4px 8px',
//                             borderRadius: '4px',
//                             border: '1px solid #ccc',
//                           }}
//                       />
//                     </div>
//                     <button
//                       style={{
//                         padding: '4px 10px',
//                         border: `1px solid ${ORANGE}`,
//                         borderRadius: 12,
//                         backgroundColor: '#fff',
//                         cursor: 'pointer',
//                         fontSize: 14,
//                         fontWeight: 600,
//                         width: 32,
//                         height: 32,
//                         display: 'flex',
//                         justifyContent: 'center',
//                         alignItems: 'center'
//                       }}
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         handleAddToPedido(convertirAItemPedido(item));
//                       }}
//                     >
//                       +
//                     </button>
//                   </div>
//                 </>
//               )}

//               {findCantidad(item.id) > 0 && (
//                 <textarea
//                   style={{
//                     width: '100%',
//                     border: '1px solid #D1D5DB',
//                     borderRadius: 8,
//                     padding: '8px',
//                     fontSize: 14,
//                     resize: 'vertical',
//                     marginTop: 8
//                   }}
//                   placeholder="Nota (sin azúcar, etc.)"
//                   value={findNota(item.id)}
//                   onChange={(e) => handleNotaChange(item.id, e.target.value)}
//                 />
//               )}
//             </div>
//           );
//         })}
//       </section>

//       <footer style={{
//             display: 'flex',
//             justifyContent: 'space-between',
//             alignItems: 'center',
//             marginTop: 32,
//             }}>
//         <OrangeButton label="Cancelar" onClick={handleCancel} variacion="claro" />
//         <button
//           style={{
//             backgroundColor: ORANGE,
//             color: '#fff',
//             padding: '12px 24px',
//             fontSize: 16,
//             fontWeight: 600,
//             border: 'none',
//             borderRadius: 24,
//             cursor: 'pointer',
//             boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
//           }}
//           onClick={handleGenerarPedido}
//         >
//           {isEditing ? 'Editar' : 'Generar'} Pedido ({readyCount} ítems)
//         </button>
//       </footer>

//       {(loading || loadingPedidos) && <Spinner />}

//       {showConfigurableModal && (
//         <ModalConfigurable
//           producto={productoConfigurable}
//           onClose={() => setShowConfigurableModal(false)}
//           onAdd={handleAddToPedido}
//         />
//       )}
//     </div>
//   );
// }