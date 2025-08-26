"use client"

import { FONDO, FONDO_COMPONENTES, ORANGE } from '../../styles/colors'
import { useEffect, useState } from 'react'
import FormCancelacion from '../../features/listaDePedidos/FormCancelacion'
import { useConfirm } from '../../components/feedback/confirmModal'
import { RefreshCcw } from 'lucide-react'
import Spinner from '@/components/feedback/Spinner'
import { conectarSocket } from '../../helpers/socket'
import { PlayCircle, Lock } from 'lucide-react'
import { Tooltip } from 'react-tooltip'
import 'react-tooltip/dist/react-tooltip.css'
import FormCierreCaja, { IFormCierreCaja } from '../../features/listaDePedidos/FormCierreDeCaja'
import FormAperturaDeCaja from '../../features/listaDePedidos/FormAperturaDeCaja'
import { usePedidosStore, IPedidos } from '@/stores/pedidosStore'
import { useAuthStore } from '@/stores/authStore'
import BotonRestaurante from '@/components/ui/Boton'
import { useCajaStore } from '@/stores/cierreDeCajaStore'
import { useRouter } from 'next/navigation'

// Interfaces de TypeScript para definir la estructura de los datos
interface IItemsPedidos {
    id: string;
    nombre: string;
    cantidad: number;
    notas?: string;
    tipo?: string; // Corregido: propiedad añadida
    opcionesSeleccionadas?: any[]; // Corregido: propiedad añadida
}


async function getUserInfo() {
    const res = await fetch('/api/user/info');
    if (!res.ok) {
        throw new Error('Error al obtener la información del usuario');
    }
    return res.json();
}

export default function Pedidos() {
    const router = useRouter()
    const confirm = useConfirm()
    const { cierreDeCaja, aperturaDeCaja, loading: loadingCaja } = useCajaStore()
    const { traerPedidos, pedidos, loading } = usePedidosStore()
    const [cancelarOpen, setCancelarOpen] = useState<boolean>(false)
    const [openCaja, setOpenCaja] = useState<boolean>(false)
    const [cierreDeCajaAbierto, setCierreDeCajaAbierto] = useState<boolean>(false)
    const [idCancelar, setIdCancelar] = useState<string>('')
    const [pedidosGuardados, setPedidosGuardados] = useState<any[]>([])

    const { logout } = useAuthStore()

    // Función para formatear pedidos que estaba ausente
    const formatearPedidos = (nuevosPedidos: IPedidos[]): IPedidos[] => {
        return nuevosPedidos.filter((pedido: IPedidos) =>
            pedido.estado !== 'PAGADO' && pedido.estado !== 'CANCELADO'
        );
    };


    useEffect(() => {
        async function init() {
            try {
                const user = await getUserInfo()
                if (!user?.establecimiento_id) return

                const socket = await conectarSocket(user.establecimiento_id)
                socket.on('pedidoCreated', ({ pedidoId }) => {
                    console.log('[WS] Nuevo pedido recibido:', pedidoId)
                    usePedidosStore.getState().traerPedidos()
                })

                socket.on('pedidos_actualizados', (nuevosPedidos: IPedidos[]) => {
                    const pedidosFormateados = formatearPedidos(nuevosPedidos)
                    usePedidosStore.setState({ pedidos: pedidosFormateados })
                })
            } catch (error) {
                console.error('Error al inicializar la aplicación:', error);
            }
        }

        init()
    }, [])

    const handleCancelPedido = (razon: string) => {
        console.log('Mandar la razon junto con el id: ', razon, idCancelar)
    }

    const handleInicioDeCaja = async (saldoInicial: number) => {
        try {
            const usuario = await getUserInfo()
            const formattedData = {
                establecimientoId: usuario.establecimiento_id,
                usuarioCajeroId: usuario.id,
                saldoInicialCaja: saldoInicial
            }
            aperturaDeCaja(formattedData)
        } catch (error) {
            console.error('Error al iniciar la caja:', error);
        }
    }

    const handleCierreDeCaja = async (data: IFormCierreCaja) => {
        try {
            const usuario = await getUserInfo()
            const formattedData = {
                establecimientoId: usuario.establecimiento_id,
                usuarioCajeroId: usuario.id,
                saldoFinalContado: data.saldoFinal,
                observaciones: data.observaciones
            }
            cierreDeCaja(formattedData)
        } catch (error) {
            console.error('Error al cerrar la caja:', error);
        }
    }

    useEffect(() => {
        const checkPedidosEnProceso = async () => {
            try {
                const res = await fetch('/api/pedidos/pendientes');
                if (!res.ok) {
                    throw new Error('Error al obtener los pedidos pendientes');
                }
                const pedidosEnProceso = await res.json();

                if (pedidosEnProceso.length > 0) {
                    const confirmado = await confirm({
                        title: 'Hay pedidos en proceso de pago',
                        description: '¿Deseas continuar con el pago del pedido pendiente?',
                        confirmText: 'Sí, continuar',
                        cancelText: 'No, guardar como pendiente'
                    })
                    if (confirmado) {
                        router.push('/tarjetas-por-pagar?pedidoId=' + pedidosEnProceso[0].pedido_id)
                    } else {
                        setPedidosGuardados(pedidosEnProceso)
                    }
                }
            } catch (error) {
                console.error('Error al verificar pedidos en proceso:', error);
            }
        }
        checkPedidosEnProceso()
        traerPedidos()
    }, [traerPedidos, router, confirm])

    const handleEliminarPedidoPendiente = async (pedidoId: string) => {
        const confirmado = await confirm({
            title: '¿Cancelar proceso de pago?',
            description: '¿Estás seguro de que quieres cancelar el proceso de pago de este pedido? Podria no cuadrar los pagos y se notificara al administrador',
            confirmText: 'Sí, cancelar',
            cancelText: 'No'
        })

        if (!confirmado) return

        try {
            const res = await fetch('/api/pagos/eliminar-pendiente', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pedidoId })
            });

            if (!res.ok) {
                throw new Error('Error al eliminar el respaldo del pedido');
            }
            setPedidosGuardados((prev) => prev.filter((pedido) => pedido.pedido_id !== pedidoId))
        } catch (error) {
            console.error('Error al eliminar el pedido pendiente:', error);
        }
    }

    const handleLogout = async () => {
        const confirmado = await confirm({
            title: '¿Deseas cerrar sesión?',
            description: 'Deberás volver a ingresar tus credenciales',
            confirmText: 'Cerrar sesión',
            cancelText: 'Cancelar'
        })
        if (confirmado) {
            await logout()
            router.push('/')
        }
    }

    const handleFetch = () => {
        traerPedidos()
    }

    return (
        <div
            style={{
                minHeight: '100vh',
                backgroundColor: FONDO,
                fontFamily: 'Lato, sans-serif',
                padding: 32,
                boxSizing: 'border-box'
            }}
        >
            <div style={{ margin: '0 auto' }}>
                <header
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 32,
                        padding: '16px 24px',
                        backgroundColor: '#ffffff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        color: '#333'
                    }}
                >
                    <h2
                        style={{
                            fontSize: 22,
                            fontWeight: 600,
                            margin: 0,
                            color: '#333'
                        }}
                    >
                        Lista de Pedidos
                    </h2>

                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        {/* Refrescar */}
                        {loading ? (
                            <h1>Cargando...</h1>
                        ) : (
                            <>
                                <span data-tooltip-id="tooltip" data-tooltip-content="Refrescar">
                                    <RefreshCcw
                                        onClick={handleFetch}
                                        style={{ cursor: 'pointer', color: '#666' }}
                                        onMouseEnter={(e) => (e.currentTarget.style.color = '#28a745')}
                                        onMouseLeave={(e) => (e.currentTarget.style.color = '#666')}
                                    />
                                </span>
                            </>
                        )}

                        {/* Icono: Inicio de caja */}
                        <span data-tooltip-id="tooltip" data-tooltip-content="Inicio de caja">
                            <PlayCircle
                                onClick={() => setOpenCaja(true)}
                                style={{ cursor: 'pointer', color: '#666' }}
                                onMouseEnter={(e) => (e.currentTarget.style.color = '#28a745')}
                                onMouseLeave={(e) => (e.currentTarget.style.color = '#666')}
                            />
                        </span>

                        {/* Icono: Cierre de caja */}
                        <span data-tooltip-id="tooltip" data-tooltip-content="Cierre de caja">
                            <Lock
                                onClick={() => setCierreDeCajaAbierto(true)}
                                style={{ cursor: 'pointer', color: '#666' }}
                                onMouseEnter={(e) => (e.currentTarget.style.color = '#28a745')}
                                onMouseLeave={(e) => (e.currentTarget.style.color = '#666')}
                            />
                        </span>
                        <BotonRestaurante label="Agregar Pedido" onClick={() => router.push('/cajero/crear_pedido')} />
                        <BotonRestaurante label="Cerrar Sesión" variacion="claro" onClick={handleLogout} />
                        <Tooltip id="tooltip" place="bottom" />
                    </div>
                </header>

                {['MESA', 'PARA_LLEVAR', 'DOMICILIO'].map((tipo) => {
                    const pedidosFiltrados = pedidos.filter((p: IPedidos) => p.tipo_pedido === tipo)
                    if (pedidosFiltrados.length === 0) {
                        const titulo =
                            tipo === 'MESA'
                                ? '🪑 Pedidos en Mesa'
                                : tipo === 'PARA_LLEVAR'
                                    ? '🥡 Pedidos Para Llevar'
                                    : '🛵 Pedidos a Domicilio'
                        const mensaje =
                            tipo === 'MESA'
                                ? 'No hay pedidos en mesa por ahora.'
                                : tipo === 'PARA_LLEVAR'
                                    ? 'No hay pedidos para llevar todavía.'
                                    : 'No hay pedidos a domicilio por el momento.'

                        return (
                            <div key={tipo} style={{ marginBottom: 48 }}>
                                <h2
                                    style={{
                                        fontSize: 24,
                                        fontWeight: 700,
                                        color: '#111827',
                                        marginBottom: 16,
                                        borderBottom: '2px solid #E5E7EB',
                                        paddingBottom: 8
                                    }}
                                >
                                    {titulo}
                                </h2>
                                <div
                                    style={{
                                        backgroundColor: FONDO_COMPONENTES,
                                        borderRadius: 24,
                                        padding: 24,
                                        textAlign: 'center',
                                        color: '#6B7280',
                                        fontSize: 16,
                                        maxWidth: 800,
                                        margin: '0 auto'
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginBottom: 16
                                        }}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill={ORANGE}
                                            viewBox="0 0 24 24"
                                            width="22"
                                            height="22"
                                            style={{ marginRight: 8 }}
                                        >
                                            <path d="M6 2L3 6v15a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V6l-3-4H6zM5 6h14v14H5V6zm7 3a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />
                                        </svg>
                                        <span style={{ fontWeight: 600 }}>{mensaje}</span>
                                    </div>
                                </div>
                            </div>
                        )
                    }

                    const titulo =
                        tipo === 'MESA'
                            ? '🪑 Pedidos en Mesa'
                            : tipo === 'PARA_LLEVAR'
                                ? '🥡 Pedidos Para Llevar'
                                : '🛵 Pedidos a Domicilio'

                    return (
                        <div key={tipo} style={{ marginBottom: 48 }}>
                            <h2
                                style={{
                                    fontSize: 24,
                                    fontWeight: 700,
                                    color: '#111827',
                                    marginBottom: 16,
                                    borderBottom: '2px solid #E5E7EB',
                                    paddingBottom: 8
                                }}
                            >
                                {titulo}
                            </h2>

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                                    gap: 24
                                }}
                            >
                                {pedidosFiltrados.map((pedido: IPedidos) => (
                                    <div
                                        key={pedido.id}
                                        style={{
                                            backgroundColor: FONDO_COMPONENTES,
                                            border: `2px solid ${pedido.estado === 'FINALIZADO' ? ORANGE : '#D1D5DB'}`,
                                            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                                            borderRadius: 24,
                                            padding: 24,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            height: 300,
                                            maxWidth: 350,
                                            width: '100%'
                                        }}
                                    >
                                        <div>
                                            <h3
                                                style={{
                                                    fontSize: 20,
                                                    fontWeight: 600,
                                                    color: '#333',
                                                    marginBottom: 12
                                                }}
                                            >
                                                {pedido.tipo_pedido === 'MESA'
                                                    ? `${pedido.mesa_numero}`
                                                    : pedido.tipo_pedido === 'PARA_LLEVAR'
                                                        ? 'Para llevar'
                                                        : 'Domicilio'}
                                            </h3>

                                            {pedido.tipo_pedido === 'DOMICILIO' && (
                                                <div style={{ marginBottom: 12, fontSize: 14, color: '#374151' }}>
                                                    <p>
                                                        <strong>Nombre:</strong> {pedido.cliente_nombre}
                                                    </p>
                                                    <p>
                                                        <strong>Celular:</strong> {pedido.cliente_telefono}
                                                    </p>
                                                    <p>
                                                        <strong>Dirección:</strong> {pedido.cliente_direccion}
                                                    </p>
                                                </div>
                                            )}

                                            <div>
                                                {pedido.pedidoItems.map((item: IItemsPedidos, indx) => {
                                                    return (
                                                        <div
                                                            key={indx}
                                                            style={{
                                                                display: 'flex',
                                                                justifyContent: 'space-between',
                                                                fontSize: 14,
                                                                borderBottom: '1px solid #E5E7EB',
                                                                paddingBottom: 6,
                                                                marginBottom: 6,
                                                                flexWrap: 'wrap'
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    display: 'flex',
                                                                    justifyContent: 'space-between',
                                                                    width: '100%'
                                                                }}
                                                            >
                                                                <span>{item.nombre}</span>
                                                                <span style={{ fontWeight: 600 }}>x{item.cantidad}</span>
                                                            </div>

                                                            {/* NUEVA LÓGICA: Mostrar opciones para productos configurables */}
                                                            {item.tipo === 'configurable' && item.opcionesSeleccionadas && (
                                                                <div
                                                                    style={{
                                                                        fontSize: 12,
                                                                        color: '#6B7280',
                                                                        marginLeft: 16,
                                                                        width: '100%'
                                                                    }}
                                                                >
                                                                    {item.opcionesSeleccionadas.map((opcion: any, opIndex: number) => (
                                                                        <p key={opIndex} style={{ margin: '2px 0' }}>
                                                                            - {opcion.nombreOpcion}: {opcion.valor}
                                                                        </p>
                                                                    ))}
                                                                </div>
                                                            )}

                                                            {/* Muestra la nota, si existe */}
                                                            {item.notas && (
                                                                <em
                                                                    style={{
                                                                        fontSize: 12,
                                                                        color: '#6B7280',
                                                                        fontStyle: 'italic',
                                                                        marginTop: 2,
                                                                        width: '100%'
                                                                    }}
                                                                >
                                                                    Nota: {item.notas}
                                                                </em>
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>

                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: 12
                                            }}
                                        >
                                            <BotonRestaurante
                                                label="Cancelar"
                                                onClick={() => {
                                                    setCancelarOpen(true)
                                                    setIdCancelar(pedido.id)
                                                }}
                                            />

                                            <BotonRestaurante
                                                label="Editar"
                                                onClick={() => {
                                                    router.push('/creacion-de-pedidos?pedidoId=' + pedido.id)
                                                }}
                                            />
                                            <BotonRestaurante
                                                label="Pagar"
                                                onClick={() => {
                                                    router.push('/pagar?pedidoId=' + pedido.id)
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )
                })}

                {pedidosGuardados.length > 0 && (
                    <div style={{ marginBottom: 48 }}>
                        <h2
                            style={{
                                fontSize: 24,
                                fontWeight: 700,
                                color: '#111827',
                                marginBottom: 16,
                                borderBottom: '2px solid #E5E7EB',
                                paddingBottom: 8
                            }}
                        >
                            💳 Pedidos por pagar
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
                            {pedidosGuardados.map((pedido) => (
                                <div
                                    key={pedido.pedido_id}
                                    style={{
                                        position: 'relative',
                                        backgroundColor: FONDO_COMPONENTES,
                                        border: `2px dashed ${ORANGE}`,
                                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.05)',
                                        borderRadius: 24,
                                        padding: 24,
                                        height: 180,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between'
                                    }}
                                >
                                    {/* ❌ Botón de eliminar arriba a la derecha */}
                                    <button
                                        onClick={() => handleEliminarPedidoPendiente(pedido.pedido_id)}
                                        style={{
                                            position: 'absolute',
                                            top: 8,
                                            right: 12,
                                            background: 'transparent',
                                            border: 'none',
                                            fontSize: 16,
                                            fontWeight: 'bold',
                                            color: '#DC2626', // rojo tipo "peligro"
                                            cursor: 'pointer',
                                            lineHeight: 1
                                        }}
                                        aria-label="Eliminar pedido pendiente"
                                    >
                                        ×
                                    </button>

                                    <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>
                                        Pedido #{pedido.pedido_id}
                                    </h3>
                                    <p style={{ fontSize: 14, color: '#6B7280' }}>
                                        Estado: <strong>Pendiente de pago</strong>
                                    </p>
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <BotonRestaurante
                                            label="Reanudar pago"
                                            onClick={() => {
                                                router.push('/tarjetas-por-pagar?pedidoId=' + pedido.pedido_id)
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <FormCancelacion
                    onClose={() => setCancelarOpen(false)}
                    onSave={(razon) => handleCancelPedido(razon)}
                    isOpen={cancelarOpen}
                />
                <FormAperturaDeCaja
                    onClose={() => setOpenCaja(false)}
                    onSave={(e) => handleInicioDeCaja(e)}
                    isOpen={openCaja}
                />
                <FormCierreCaja
                    onClose={() => setCierreDeCajaAbierto(false)}
                    onSave={(e) => handleCierreDeCaja(e)}
                    isOpen={cierreDeCajaAbierto}
                />
            </div>
            {loading || (loadingCaja && <Spinner />)}
        </div>
    )
}
