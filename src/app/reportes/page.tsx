"use client"

import { useReportesDashboardStore } from '@/stores/reportesStore';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FONDO, FONDO_COMPONENTES } from "@/styles/colors";
import Spinner from '@/components/feedback/Spinner';
import InputField from '@/components/ui/InputField';
import SimpleSelect from '@/components/ui/SimpleSelect';
import Boton from '@/components/ui/Boton';

const ErrorMessage = ({ message }: { message: string }) => (
    <div className="p-6 bg-red-50 text-red-700 rounded-xl shadow text-center">
        <p className="font-semibold text-lg">Error al cargar los datos</p>
        <p className="text-sm mt-2">{message}</p>
        <p className="text-xs text-gray-500 mt-1">Por favor, inténtalo de nuevo más tarde.</p>
    </div>
);

const StatCard = ({ title, value }: { title: string, value: string | number }) => (
    <div className="bg-white p-6 rounded-xl shadow flex flex-col items-start justify-between border border-gray-100">
        <h3 className="text-sm font-medium text-gray-700 mb-2">{title}</h3>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
);

const ReportHeader = ({ title, children }: { title: string, children?: React.ReactNode }) => (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        {children && <div className="flex flex-wrap items-end gap-4">{children}</div>}
    </header>
);

const ReporteVentasView = () => {
    const { reporteVentas, loading, error, generarReporteVentas } = useReportesDashboardStore();
    const [fechaInicio, setFechaInicio] = useState(""); 
    const [fechaFin, setFechaFin] = useState(""); 

    const handleGenerarReporte = () => {
        if (!fechaInicio || !fechaFin) {
            toast.error("Por favor, selecciona un rango de fechas completo.");
            return;
        }
        generarReporteVentas(fechaInicio, fechaFin);
    };

    if (loading.ventas) return <Spinner />;
    if (error.ventas) return <ErrorMessage message={error.ventas} />;

    return (
        <div className="space-y-8">
            <ReportHeader title="Reporte de Ventas">
                <InputField
                    label="Fecha de Inicio"
                    type="date"
                    value={fechaInicio}
                    onChange={e => setFechaInicio(e.target.value)}
                />
                <InputField
                    label="Fecha de Fin"
                    type="date"
                    value={fechaFin}
                    onChange={e => setFechaFin(e.target.value)}
                />
                <Boton label="Generar Reporte" onClick={handleGenerarReporte}>
                    Generar Reporte
                </Boton>
            </ReportHeader>
            
            {reporteVentas ? (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard 
                            title="Total Ventas" 
                            value={`$${reporteVentas.resumenFinanciero.totalVentas.toLocaleString()}`} 
                        />
                        <StatCard 
                            title="Ventas Netas" 
                            value={`$${reporteVentas.resumenFinanciero.totalNeto.toLocaleString()}`} 
                        />
                        <StatCard 
                            title="Total Impuestos" 
                            value={`$${reporteVentas.resumenFinanciero.totalImpuestos.toLocaleString()}`} 
                        />
                        <StatCard 
                            title="Total Descuentos" 
                            value={`$${reporteVentas.resumenFinanciero.totalDescuentos.toLocaleString()}`} 
                        />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-gray-50 p-6 rounded-xl shadow border border-gray-100">
                            <h3 className="text-lg font-semibold mb-4 text-gray-800">Ventas por Categoría</h3>
                            <ul className="space-y-4">
                                {reporteVentas.ventasPorCategoria.map((item, index) => (
                                    <li key={index} className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                                        <span className="font-medium text-gray-700">{item.categoria}</span>
                                        <span className="text-gray-900 font-bold">${item.total.toLocaleString()}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="bg-gray-50 p-6 rounded-xl shadow border border-gray-100">
                            <h3 className="text-lg font-semibold mb-4 text-gray-800">Top Productos Vendidos</h3>
                            <ul className="space-y-4">
                                {reporteVentas.topProductosVendidos.map((item, index) => (
                                    <li key={index} className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                                        <span className="font-medium text-gray-700">{item.producto}</span>
                                        <span className="text-gray-900 font-bold">{item.cantidad} unidades</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </>
            ) : (
                <div className="text-center p-8 bg-gray-50 rounded-xl shadow-inner border border-dashed border-gray-200 text-gray-400">
                    <p className="text-lg">Selecciona un rango de fechas y haz clic en "Generar Reporte".</p>
                </div>
            )}
        </div>
    );
};

const ReporteInventarioView = () => {
    const { reporteInventario, loading, error, generarReporteInventario } = useReportesDashboardStore();

    useEffect(() => {
        generarReporteInventario();
    }, [generarReporteInventario]);

    if (loading.inventario) return <Spinner />;
    if (error.inventario) return <ErrorMessage message={error.inventario} />;
    if (!reporteInventario) return <div className="text-center p-8 text-gray-500">Reporte de inventario no disponible.</div>;

    const { resumenInventario, detalleInventario } = reporteInventario;

    return (
        <div className="space-y-8">
            <ReportHeader title="Reporte de Inventario" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <StatCard 
                    title="Total Ingredientes" 
                    value={resumenInventario.totalIngredientes} 
                />
                <StatCard 
                    title="Items Bajo Stock" 
                    value={resumenInventario.itemsBajoStock} 
                />
                <StatCard 
                    title="Valor Total" 
                    value={`$${resumenInventario.valorTotalInventario.toLocaleString()}`} 
                />
            </div>

            <div className="bg-gray-50 p-6 rounded-xl shadow border border-gray-100">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Detalle de Inventario</h3>
                <div className="overflow-x-auto rounded-xl">
                    <table className="min-w-full bg-white rounded-lg">
                        <thead className="bg-gray-100 text-gray-700 uppercase text-xs sm:text-sm">
                            <tr>
                                <th className="py-4 px-6 text-left">Nombre</th>
                                <th className="py-4 px-6 text-left">Stock Actual</th>
                                <th className="py-4 px-6 text-left">Stock Mínimo</th>
                                <th className="py-4 px-6 text-left">Costo Unitario</th>
                                <th className="py-4 px-6 text-left">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 text-gray-600">
                            {detalleInventario.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 transition-colors duration-200">
                                    <td className="py-4 px-6 font-medium">{item.nombre}</td>
                                    <td className="py-4 px-6">{item.stockActual}</td>
                                    <td className="py-4 px-6">{item.stockMinimo}</td>
                                    <td className="py-4 px-6">${item.costoUnitario.toLocaleString()}</td>
                                    <td className="py-4 px-6">
                                        <span className={`py-1 px-3 rounded-full text-xs font-semibold ${
                                            item.estado === 'BAJO_STOCK' ? 'bg-red-100 text-red-700' : 
                                            item.estado === 'INVENTARIO_SUFICIENTE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                        }`}>
                                            {item.estado.replace(/_/g, ' ')}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const ReportePedidosView = () => {
    const { reportePedidos, loading, error, generarReportePedidos } = useReportesDashboardStore();
    const [estadoPedido, setEstadoPedido] = useState("ABIERTO"); 
    const [estadoCocinaItem, setEstadoCocinaItem] = useState("PENDIENTE"); 
    const estadosPedido = ["ABIERTO", "PAGADO", "CANCELADO"];
    const estadosCocina = ["PENDIENTE", "EN_PREPARACION", "ENVIADO_A_COCINA", "LISTO", "CANCELADO"];

    const handleGenerarReporte = () => {
        generarReportePedidos(estadoPedido, estadoCocinaItem);
    };

    if (loading.pedidos) return <Spinner />;
    if (error.pedidos) return <ErrorMessage message={error.pedidos} />;

    return (
        <div className="space-y-8">
            <ReportHeader title="Reporte de Pedidos">
                <SimpleSelect
                    label="Estado del Pedido"
                    value={estadoPedido}
                    options={estadosPedido.map(e => ({ value: e, label: e.replace(/_/g, ' ') }))}
                    onChange={setEstadoPedido}
                />
                <SimpleSelect
                    label="Estado en Cocina"
                    value={estadoCocinaItem}
                    options={estadosCocina.map(e => ({ value: e, label: e.replace(/_/g, ' ') }))}
                    onChange={setEstadoCocinaItem}
                />
                <Boton label="Generar Reporte" onClick={handleGenerarReporte}>
                    Generar Reporte
                </Boton>
            </ReportHeader>
            
            {reportePedidos ? (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard 
                            title="Total Pedidos" 
                            value={reportePedidos.resumenPedidos.totalPedidos} 
                        />
                        <StatCard 
                            title="Pedidos Abiertos" 
                            value={reportePedidos.resumenPedidos.pedidosAbiertos} 
                        />
                        <StatCard 
                            title="En Preparación" 
                            value={reportePedidos.resumenPedidos.pedidosEnPreparacion} 
                        />
                        <StatCard 
                            title="Listos para Entregar" 
                            value={reportePedidos.resumenPedidos.pedidosListos} 
                        />
                    </div>
                    <div className="bg-gray-50 p-6 rounded-xl shadow border border-gray-100">
                        <h3 className="text-lg font-semibold mb-4 text-gray-800">Detalle de Pedidos</h3>
                        <div className="overflow-x-auto rounded-xl">
                            <table className="min-w-full bg-white rounded-lg">
                                <thead className="bg-gray-100 text-gray-700 uppercase text-xs sm:text-sm">
                                    <tr>
                                        <th className="py-4 px-6 text-left">Pedido ID</th>
                                        <th className="py-4 px-6 text-left">Tipo</th>
                                        <th className="py-4 px-6 text-left">Estado</th>
                                        <th className="py-4 px-6 text-left">Mesa</th>
                                        <th className="py-4 px-6 text-left">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200 text-gray-600">
                                    {reportePedidos.detallePedidos.map((pedido) => (
                                        <tr key={pedido.id} className="hover:bg-gray-50 transition-colors duration-200">
                                            <td className="py-4 px-6 font-medium">{pedido.id.substring(0, 8)}...</td>
                                            <td className="py-4 px-6">{pedido.tipoPedido.replace(/_/g, ' ')}</td>
                                            <td className="py-4 px-6">
                                                <span className={`py-1 px-3 rounded-full text-xs font-semibold ${
                                                    pedido.estadoPedido === 'PAGADO' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                    {pedido.estadoPedido.replace(/_/g, ' ')}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">{pedido.mesa}</td>
                                            <td className="py-4 px-6">${pedido.totalEstimado.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="text-center p-8 bg-gray-50 rounded-xl shadow-inner border border-dashed border-gray-200 text-gray-400">
                    <p className="text-lg">Selecciona los estados deseados y haz clic en "Generar Reporte".</p>
                </div>
            )}
        </div>
    );
};

// Componente principal
export default function App() {
    const [activeReporte, setActiveReporte] = useState<'ventas' | 'inventario' | 'pedidos'>('ventas');

    return (
        <div className="min-h-screen p-6 sm:p-10 font-sans" style={{ background: FONDO }}>
            <h1 className="text-4xl font-extrabold text-center text-gray-900 mb-8">
                Dashboard de Reportes
            </h1>

            <div className="flex justify-center space-x-4 mb-8">
                <Boton
                    label="Ventas"
                    onClick={() => setActiveReporte('ventas')}
                />
                <Boton
                    label="Inventario"
                    onClick={() => setActiveReporte('inventario')}
                />
                <Boton
                    label="Pedidos"
                    onClick={() => setActiveReporte('pedidos')}
                />
            </div>

            <div className="max-w-7xl mx-auto p-8 rounded-3xl shadow-2xl border border-gray-100" style={{ background: FONDO_COMPONENTES }}>
                {activeReporte === 'ventas' && <ReporteVentasView />}
                {activeReporte === 'inventario' && <ReporteInventarioView />}
                {activeReporte === 'pedidos' && <ReportePedidosView />}
            </div>
        </div>
    );
}
