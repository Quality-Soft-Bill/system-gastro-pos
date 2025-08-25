'use client'

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import Spinner from '@/components/feedback/Spinner';
import BotonRestaurante from '@/components/ui/Boton';
import { ORANGE } from '@/styles/colors';
import { generarPayloadPago } from '@/utils/generarPagoPayload';
import { ArrowLeft } from 'lucide-react';
import { FacturaEntity, useFacturasStore } from '@/stores/facturasStore';


const Checkbox = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) => {
    return (
        <label className="flex items-center space-x-2 cursor-pointer">
            <input
                type="checkbox"
                className="form-checkbox h-5 w-5 text-orange-500 rounded-md transition-colors duration-200"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
            />
            <span className="text-gray-700 font-medium">{label}</span>
        </label>
    );
};

const DENOMINATIONS = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100];

export default function Cambio() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const locationState = useMemo(() => {
        const pedidoId = searchParams.get('pedidoId') ?? '';
        const total = searchParams.get('total');
        const idx = searchParams.get('idx');
        return {
            pedidoId: pedidoId,
            total: total ? Number(total) : 0,
            idx: idx ? Number(idx) : 0
        };
    }, [searchParams]);

    const { pagarPedido, loading, getFacturaPdf } = useFacturasStore();
    const { idx, total, pedidoId } = locationState;

    const [counts, setCounts] = useState<Record<number, number>>({});
    const [totalReceived, setTotalReceived] = useState(0);
    const [change, setChange] = useState(0);
    const [declarar, setDeclarar] = useState<boolean>(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [returnBreakdown, setReturnBreakdown] = useState<Record<number, number>>({});
    
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [showPdfModal, setShowPdfModal] = useState(false);

    useEffect(() => {
        setCounts({});
        setTotalReceived(0);
    }, [declarar]);

    useEffect(() => {
        if (!declarar) {
            setTotalReceived(total);
            return;
        }
        const sum = DENOMINATIONS.reduce((acc, denom) => {
            const cnt = counts[denom] || 0;
            return acc + denom * cnt;
        }, 0);
        setTotalReceived(sum);
    }, [counts, declarar, total]);

    useEffect(() => {
        const changeAmount = Math.max(totalReceived - total, 0);
        setChange(changeAmount);

        let remaining = changeAmount;
        const breakdown: Record<number, number> = {};

        for (const denom of DENOMINATIONS) {
            const cnt = Math.floor(remaining / denom);
            if (cnt > 0) {
                breakdown[denom] = cnt;
                remaining -= denom * cnt;
            }
        }
        setReturnBreakdown(breakdown);
    }, [totalReceived, total]);

    const handleCountChange = (denom: number, value: string) => {
        const num = Math.max(0, Math.floor(Number(value) || 0));
        setCounts({ ...counts, [denom]: num });
    };

    const cancelar = () => {
        router.push(`/tarjetas-por-pagar?pedidoId=${pedidoId}`);
    };

    const handleClosePdfModal = () => {
        if (pdfUrl) {
            URL.revokeObjectURL(pdfUrl);
        }
        setShowPdfModal(false);
        setPdfUrl(null);
        router.push(`/tarjetas-por-pagar?pedidoId=${pedidoId}`);
    };

    const finalizar = async () => {
        if (isSubmitting) return;
        const recibido = declarar ? totalReceived : total;

        if (recibido < total) {
            toast.error('El dinero entregado no es suficiente.');
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await generarPayloadPago({
                pedidoId,
                idx,
                division: { direccion: '', telefono: '', dv: '', nota: '' }, 
                total,
                esEfectivo: true,
                denominacionesEfectivo: declarar ? counts : undefined,
            });

            if (!result) {
                toast.error('No se encontró la información de pago.');
                setIsSubmitting(false);
                return;
            }

            const factura: FacturaEntity | null = await pagarPedido(result.payload);

            if (!factura) {
                setIsSubmitting(false);
                return;
            }

            const pdfBlob = await getFacturaPdf(factura.id);

            if (pdfBlob instanceof Blob && pdfBlob.type === 'application/pdf') {
                const url = URL.createObjectURL(pdfBlob);
                setPdfUrl(url);
                setShowPdfModal(true);
                toast.success('Factura generada correctamente.');
            } else {
                toast.warning('Factura procesada, pero no se pudo obtener el PDF válido.');
                handleClosePdfModal();
            }
        } catch (error) {
            console.error(error);
            toast.error('Ocurrió un error al procesar el pago.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8 font-sans">
            {/* Encabezado */}
            <div className="flex items-center gap-3 mb-8">
                <ArrowLeft size={24} onClick={cancelar} className="cursor-pointer text-orange-500" />
                <h1 className="text-3xl font-bold text-gray-800 m-0">
                    Recibir y Devolver Cambio
                </h1>
            </div>

            {/* Resumen de pago */}
            <div className="bg-white rounded-lg p-5 shadow-md text-xl font-semibold">
                Total a Pagar: <span className="text-orange-500">{total.toLocaleString()}</span>
            </div>

            {/* Opción de declarar billetes */}
            <div className="my-5">
                <Checkbox
                    label="Declarar billetes"
                    checked={declarar}
                    onChange={(checked) => setDeclarar(checked)}
                />
            </div>

            {/* Sección de denominaciones */}
            {declarar && (
                <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-5 mb-5">
                        {DENOMINATIONS.map((denom) => (
                            <div key={denom} className="bg-white rounded-lg p-4 shadow-md text-center flex flex-col items-center justify-center">
                                <div className="text-gray-800 font-medium text-lg">{denom.toLocaleString()}</div>
                                <input
                                    type="number"
                                    min={0}
                                    className="w-full mt-2 p-2 border border-gray-300 rounded-md text-right focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200"
                                    value={counts[denom] || ''}
                                    onChange={(e) => handleCountChange(denom, e.target.value)}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="space-y-4">
                        <div className="bg-white rounded-lg p-5 shadow-md text-xl font-semibold">
                            Total Recibido:{' '}
                            <span className={totalReceived >= total ? 'text-green-600' : 'text-red-600'}>
                                {totalReceived.toLocaleString()}
                            </span>
                        </div>

                        <div className="bg-white rounded-lg p-5 shadow-md text-xl font-semibold">
                            Cambio: <span className="text-orange-600">{change.toLocaleString()}</span>
                        </div>

                        {change > 0 && (
                            <div className="bg-white rounded-lg p-5 shadow-md text-lg font-medium">
                                <div className="text-gray-800 mb-2">Devolver:</div>
                                {Object.entries(returnBreakdown).map(([denom, cnt]) => (
                                    <div key={denom} className="text-gray-600">
                                        {cnt} x {Number(denom).toLocaleString()}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Pie de página con botones */}
            <footer className="flex justify-between items-center mt-8">
                <BotonRestaurante label="Cancelar" variacion="claro" onClick={cancelar} />
                <BotonRestaurante
                    label={isSubmitting ? 'Procesando...' : 'Finalizar'}
                    onClick={finalizar}
                    disabled={isSubmitting}
                />
            </footer>

            {loading && <Spinner />}

            {/* Modal para el PDF */}
            {showPdfModal && pdfUrl && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg w-11/12 md:w-3/4 lg:w-1/2 h-5/6 flex flex-col overflow-hidden shadow-2xl">
                        <div className="p-2 text-right">
                            <button
                                className="bg-transparent border-none text-xl cursor-pointer"
                                onClick={handleClosePdfModal}
                            >
                                ✖
                            </button>
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <iframe
                                src={pdfUrl}
                                width="100%"
                                height="100%"
                                title="Factura PDF"
                                className="border-none"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}














// 'use client'

// import React, { useState, useEffect, useMemo } from 'react';
// import { useRouter, useSearchParams } from 'next/navigation';
// import { toast } from 'sonner';
// import Spinner from '@/components/feedback/Spinner';
// import BotonRestaurante from '@/components/ui/Boton';
// import { ORANGE } from '@/styles/colors';
// import { generarPayloadPago } from '@/utils/generarPagoPayload';
// import { ArrowLeft } from 'lucide-react';
// import { FacturaEntity, useFacturasStore } from '@/stores/facturasStore';




// export type IDataOpcional = {
//   direccion: string
//   telefono: string
//   dv: string
//   nota: string
// }

// export interface DatosOpcionalesProps {
//   division: IDataOpcional
//   onUpdate: (upd: Partial<IDataOpcional>) => void
// }

// export const DatosOpcionales: React.FC<DatosOpcionalesProps> = ({ division, onUpdate }) => {
//   const { direccion = '', telefono = '', dv = '', nota = '' } = division
//   return (
//     <>
//       <InputField
//         label="Direccion"
//         value={direccion}
//         onChange={(e) => onUpdate({ direccion: e.target.value })}
//       />
//       <InputField
//         label="Telefono"
//         type="number"
//         value={telefono}
//         onChange={(e) => onUpdate({ telefono: e.target.value })}
//       />
//       <InputField
//         label="DV"
//         type="number"
//         value={dv}
//         onChange={(e) => onUpdate({ dv: e.target.value })}
//       />
//       <InputField label="Nota" value={nota} onChange={(e) => onUpdate({ nota: e.target.value })} />
//     </>
//   )
// }




// // Componentes refactorizados con Tailwind CSS
// const Checkbox = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) => {
//     return (
//         <label className="flex items-center space-x-2 cursor-pointer">
//             <input
//                 type="checkbox"
//                 className="form-checkbox h-5 w-5 text-orange-500 rounded-md transition-colors duration-200"
//                 checked={checked}
//                 onChange={(e) => onChange(e.target.checked)}
//             />
//             <span className="text-gray-700 font-medium">{label}</span>
//         </label>
//     );
// };

// const DatosOpcionales = ({ division, onUpdate }: { division: IDataOpcional, onUpdate: (upd: Partial<IDataOpcional>) => void }) => {
//     return (
//         <div className="space-y-4">
//             <input
//                 type="text"
//                 placeholder="Dirección"
//                 value={division.direccion}
//                 onChange={(e) => onUpdate({ direccion: e.target.value })}
//                 className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200"
//             />
//             <input
//                 type="text"
//                 placeholder="Teléfono"
//                 value={division.telefono}
//                 onChange={(e) => onUpdate({ telefono: e.target.value })}
//                 className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200"
//             />
//             <textarea
//                 placeholder="Nota"
//                 value={division.nota}
//                 onChange={(e) => onUpdate({ nota: e.target.value })}
//                 className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200 resize-y"
//             />
//             <input
//                 type="text"
//                 placeholder="DV"
//                 value={division.dv}
//                 onChange={(e) => onUpdate({ dv: e.target.value })}
//                 className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200"
//             />
//         </div>
//     );
// };

// const DENOMINATIONS = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100];

// export default function Cambio() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const locationState = useMemo(() => {
//     const pedidoId = searchParams.get('pedidoId');
//     const total = searchParams.get('total');
//     const idx = searchParams.get('idx');
//     return {
//         pedidoId: pedidoId,
//         total: total ? Number(total) : 0,
//         idx: idx ? Number(idx) : 0
//     };
//   }, [searchParams]);

//   const { pagarPedido, loading, getFacturaPdf } = useFacturasStore();
//   const { idx, total, pedidoId } = locationState;

//   const [counts, setCounts] = useState<Record<number, number>>({});
//   const [totalReceived, setTotalReceived] = useState(0);
//   const [change, setChange] = useState(0);
//   const [declarar, setDeclarar] = useState<boolean>(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [returnBreakdown, setReturnBreakdown] = useState<Record<number, number>>({});
//   const [division, setDivision] = useState<IDataOpcional>({
//     direccion: '',
//     telefono: '',
//     nota: '',
//     dv: '',
//   });

//   const [pdfUrl, setPdfUrl] = useState<string | null>(null);
//   const [showPdfModal, setShowPdfModal] = useState(false);

//   useEffect(() => {
//     setCounts({});
//     setTotalReceived(0);
//   }, [declarar]);

//   useEffect(() => {
//     if (!declarar) {
//       setTotalReceived(total);
//       return;
//     }
//     const sum = DENOMINATIONS.reduce((acc, denom) => {
//       const cnt = counts[denom] || 0;
//       return acc + denom * cnt;
//     }, 0);
//     setTotalReceived(sum);
//   }, [counts, declarar, total]);

//   useEffect(() => {
//     const changeAmount = Math.max(totalReceived - total, 0);
//     setChange(changeAmount);

//     let remaining = changeAmount;
//     const breakdown: Record<number, number> = {};

//     for (const denom of DENOMINATIONS) {
//       const cnt = Math.floor(remaining / denom);
//       if (cnt > 0) {
//         breakdown[denom] = cnt;
//         remaining -= denom * cnt;
//       }
//     }
//     setReturnBreakdown(breakdown);
//   }, [totalReceived, total]);

//   const handleCountChange = (denom: number, value: string) => {
//     const num = Math.max(0, Math.floor(Number(value) || 0));
//     setCounts({ ...counts, [denom]: num });
//   };

//   const handleUpdateDivision = (upd: Partial<IDataOpcional>) => {
//     setDivision((prev) => ({ ...prev, ...upd }));
//   };

//   const cancelar = () => {
//     router.push(`/tarjetas-por-pagar?pedidoId=${pedidoId}`);
//   };

//   const handleClosePdfModal = () => {
//     if (pdfUrl) {
//       URL.revokeObjectURL(pdfUrl);
//     }
//     setShowPdfModal(false);
//     setPdfUrl(null);
//     router.push(`/tarjetas-por-pagar?pedidoId=${pedidoId}`);
//   };

//   const finalizar = async () => {
//     if (isSubmitting) return;
//     const recibido = declarar ? totalReceived : total;

//     if (recibido < total) {
//       toast.error('El dinero entregado no es suficiente.');
//       return;
//     }

//     setIsSubmitting(true);
//     try {
//       const result = await generarPayloadPago({
//         pedidoId,
//         idx,
//         division,
//         total,
//         esEfectivo: true,
//         denominacionesEfectivo: declarar ? counts : undefined,
//       });

//       if (!result) {
//         toast.error('No se encontró la información de pago.');
//         setIsSubmitting(false);
//         return;
//       }

//       const factura: FacturaEntity | null = await pagarPedido(result.payload);

//       if (!factura) {
//         setIsSubmitting(false);
//         return;
//       }

//       const pdfBlob = await getFacturaPdf(factura.id);

//       if (pdfBlob instanceof Blob && pdfBlob.type === 'application/pdf') {
//         const url = URL.createObjectURL(pdfBlob);
//         setPdfUrl(url);
//         setShowPdfModal(true);
//         toast.success('Factura generada correctamente.');
//       } else {
//         toast.warning('Factura procesada, pero no se pudo obtener el PDF válido.');
//         handleClosePdfModal();
//       }
//     } catch (error) {
//       console.error(error);
//       toast.error('Ocurrió un error al procesar el pago.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 p-8 font-sans">
//       {/* Encabezado */}
//       <div className="flex items-center gap-3 mb-8">
//         <ArrowLeft size={24} onClick={cancelar} className="cursor-pointer text-orange-500" />
//         <h1 className="text-3xl font-bold text-gray-800 m-0">
//           Recibir y Devolver Cambio
//         </h1>
//       </div>

//       {/* Resumen de pago */}
//       <div className="bg-white rounded-lg p-5 shadow-md text-xl font-semibold">
//         Total a Pagar: <span className="text-orange-500">{total.toLocaleString()}</span>
//       </div>

//       {/* Opción de declarar billetes */}
//       <div className="my-5">
//         <Checkbox
//           label="Declarar billetes"
//           checked={declarar}
//           onChange={(checked) => setDeclarar(checked)}
//         />
//       </div>

//       {/* Sección de denominaciones */}
//       {declarar && (
//         <>
//           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-5 mb-5">
//             {DENOMINATIONS.map((denom) => (
//               <div key={denom} className="bg-white rounded-lg p-4 shadow-md text-center flex flex-col items-center justify-center">
//                 <div className="text-gray-800 font-medium text-lg">{denom.toLocaleString()}</div>
//                 <input
//                   type="number"
//                   min={0}
//                   className="w-full mt-2 p-2 border border-gray-300 rounded-md text-right focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200"
//                   value={counts[denom] || ''}
//                   onChange={(e) => handleCountChange(denom, e.target.value)}
//                 />
//               </div>
//             ))}
//           </div>

//           <div className="space-y-4">
//             <div className="bg-white rounded-lg p-5 shadow-md text-xl font-semibold">
//               Total Recibido:{' '}
//               <span className={totalReceived >= total ? 'text-green-600' : 'text-red-600'}>
//                 {totalReceived.toLocaleString()}
//               </span>
//             </div>

//             <div className="bg-white rounded-lg p-5 shadow-md text-xl font-semibold">
//               Cambio: <span className="text-orange-600">{change.toLocaleString()}</span>
//             </div>

//             {change > 0 && (
//               <div className="bg-white rounded-lg p-5 shadow-md text-lg font-medium">
//                 <div className="text-gray-800 mb-2">Devolver:</div>
//                 {Object.entries(returnBreakdown).map(([denom, cnt]) => (
//                   <div key={denom} className="text-gray-600">
//                     {cnt} x {Number(denom).toLocaleString()}
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         </>
//       )}

//       {/* Sección de datos opcionales */}
//       <div className="bg-white rounded-lg p-5 shadow-md mt-8">
//         <h2 className="text-center text-xl font-bold text-gray-700 mb-4">
//           Datos opcionales
//         </h2>
//         <DatosOpcionales division={division} onUpdate={handleUpdateDivision} />
//       </div>

//       {/* Pie de página con botones */}
//       <footer className="flex justify-between items-center mt-8">
//         <BotonRestaurante label="Cancelar" variacion="claro" onClick={cancelar} />
//         <BotonRestaurante
//           label={isSubmitting ? 'Procesando...' : 'Finalizar'}
//           onClick={finalizar}
//           disabled={isSubmitting}
//         />
//       </footer>

//       {loading && <Spinner />}

//       {/* Modal para el PDF */}
//       {showPdfModal && pdfUrl && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg w-11/12 md:w-3/4 lg:w-1/2 h-5/6 flex flex-col overflow-hidden shadow-2xl">
//             <div className="p-2 text-right">
//               <button
//                 className="bg-transparent border-none text-xl cursor-pointer"
//                 onClick={handleClosePdfModal}
//               >
//                 ✖
//               </button>
//             </div>
//             <div className="flex-1 overflow-hidden">
//               <iframe
//                 src={pdfUrl}
//                 width="100%"
//                 height="100%"
//                 title="Factura PDF"
//                 className="border-none"
//               />
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }