"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { FacturaEntity, useFacturasStore } from "@/stores/facturasStore";
import { DatosOpcionales, IDataOpcional } from "@/components/DatosOpcionales";
import { useCardStore } from "@/stores/CardsStore";
import { IPedidos } from "@/types/models";
import { ORANGE } from "@/styles/colors";
import Checkbox from "@/components/ui/CheckBox";
import toast from "react-hot-toast";
import Spinner from "@/components/feedback/Spinner";
import BotonRestaurante from "@/components/ui/Boton";
import { generarPayloadPago } from "@/utils/generarPagoPayload";
import { useRouter } from "next/navigation";
import { usePedidosStore } from "@/stores/pedidosStore";

const DENOMINATIONS = [
  100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100,
];

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f0f2f5",
    padding: 32,
    fontFamily: "Arial, sans-serif",
  },
  summary: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 20,
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    marginTop: 20,
    fontSize: 18,
    fontWeight: 600,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
    gap: 16,
    marginBottom: 20,
    marginTop: 20,
  },
  cell: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    textAlign: "center" as const,
  },
  input: {
    width: "60px",
    padding: 8,
    border: "1px solid #ccc",
    borderRadius: 4,
    textAlign: "right" as const,
  },
  cajaDatosExtra: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 20,
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    marginTop: 20,
  },
};

export default function Cambio() {
  const router = useRouter();

  const { pagarPedido, loading, getFacturaPdf } = useFacturasStore();
  const { idDivision, idPedido } = useCardStore();
  const [pedidoPorPagar, setPedidoPorPagar] = useState<IPedidos | null>(null);
  const { traerPedidoPorId } = usePedidosStore();

  const [counts, setCounts] = useState<Record<number, number>>({});
  const [totalReceived, setTotalReceived] = useState(0);
  const [change, setChange] = useState(0);
  const [declarar, setDeclarar] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [returnBreakdown, setReturnBreakdown] = useState<
    Record<number, number>
  >({});
  const [division, setDivision] = useState<IDataOpcional>({
    direccion: "",
    telefono: "",
    nota: "",
    dv: "",
  });

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);

  useEffect(() => {
    pintarDatosDelPedido();
  }, [idPedido]);

  const pintarDatosDelPedido = async () => {
    if (!idPedido) {
      router.push("/cajero/pagar?pedidoId=" + idPedido);

      return;
    }
    const respuesta = await traerPedidoPorId(idPedido);
    if (!respuesta || !respuesta.pedidoItems) {
      toast.error("No se recibió un pedido válido.");
      router.push("/cajero/pagar?pedidoId=" + idPedido);
      return;
    }

    setPedidoPorPagar(respuesta);
  };

  useEffect(() => {
    setCounts({});
    setTotalReceived(0);
  }, [declarar]);

  useEffect(() => {
    if (!declarar) {
      setTotalReceived(Number(pedidoPorPagar?.total_estimado));
      return;
    }
    const sum = DENOMINATIONS.reduce((acc, denom) => {
      const cnt = counts[denom] || 0;
      return acc + denom * cnt;
    }, 0);
    setTotalReceived(sum);
  }, [counts, declarar, pedidoPorPagar?.total_estimado]);

  useEffect(() => {
    if (!pedidoPorPagar) return;
    const changeAmount = Math.max(
      totalReceived - Number(pedidoPorPagar?.total_estimado),
      0
    );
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
  }, [totalReceived, pedidoPorPagar]);

  const handleCountChange = (denom: number, value: string) => {
    const num = Math.max(0, Math.floor(Number(value) || 0));
    setCounts({ ...counts, [denom]: num });
  };

  const handleUpdateDivision = (upd: Partial<IDataOpcional>) => {
    setDivision((prev) => ({ ...prev, ...upd }));
  };

  const cancelar = () => {
    router.push("/cajero/pagar?pedidoId=" + idPedido);
  };

  const handleClosePdfModal = () => {
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
    }
    setShowPdfModal(false);
    setPdfUrl(null);

    router.push("/cajero/pagar?pedidoId=" + idPedido);
  };

  const finalizar = async () => {
    if (!pedidoPorPagar) return;
    if (isSubmitting) return;
    const recibido = declarar ? totalReceived : pedidoPorPagar?.total_estimado;

    if (recibido < pedidoPorPagar?.total_estimado) {
      toast.error("El dinero entregado no es suficiente.");
      return;
    }

    setIsSubmitting(true);
    try {
      const divisionFinal: IDataOpcional = {
        direccion:
          division.direccion === "" ? "KR 3A 17 98" : division.direccion,
        telefono: division.telefono === "" ? "3503590606" : division.telefono,
        dv: division.dv === "" ? "0" : division.dv,
        nota: division.nota === "" ? "SIN NOTA" : division.nota,
      };

      const result = await generarPayloadPago({
        pedidoId: idPedido || "",
        idDivision: idDivision,
        division: divisionFinal,
        esEfectivo: true,
        denominacionesEfectivo: declarar ? counts : undefined,
      });

      if (!result) {
        toast.error("No se encontró la información de pago.");
        return;
      }

      const factura: FacturaEntity | null = await pagarPedido(result);

      if (!factura) {
        setIsSubmitting(false);
        return;
      }

      const pdfBlob = await getFacturaPdf(factura.id, false);

      if (pdfBlob instanceof Blob && pdfBlob.type === "application/pdf") {
        const url = URL.createObjectURL(pdfBlob);
        setPdfUrl(url);
        setShowPdfModal(true);
        toast.success("Factura generada correctamente.");
      } else {
        toast.error(
          "Factura procesada, pero no se pudo obtener el PDF válido."
        );
        handleClosePdfModal();
      }

      // Obtener el respaldo
      if (!idPedido) return;
      const respaldoKey = `respaldo_${idPedido}`;
      const respaldoStr = localStorage.getItem(respaldoKey);
      if (!respaldoStr) {
        console.error("No hay respaldo");
        return;
      }
      const respaldo = JSON.parse(respaldoStr);

      if (respaldo) {
        if (respaldo.divisiones && respaldo.divisiones.length > 0) {
          // Si hay divisiones, marcar la correspondiente como pagada
          const divisionIdx = respaldo.divisiones.findIndex(
            (d: any) => d.id === idDivision
          );

          if (divisionIdx !== -1) {
            respaldo.divisiones[divisionIdx].pagada = true;
          } else {
            console.warn("No se encontró la división a marcar como pagada.");
          }
        } else {
          // Si no hay divisiones, marcar singleDivision como pagada
          respaldo.singleDivision.pagada = true;
        }

        // Guardar nuevamente en el store
        localStorage.setItem(`respaldo_${idPedido}`, JSON.stringify(respaldo));
      } else {
        console.warn("No se encontró respaldo para este pedido.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Ocurrió un error al procesar el pago.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 32,
        }}
      >
        <ArrowLeft
          size={24}
          onClick={cancelar}
          style={{ cursor: "pointer", stroke: ORANGE }}
        />
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#333", margin: 0 }}>
          Recibir y Devolver Cambio
        </h1>
      </div>

      <div style={styles.summary}>
        Total a Pagar:{" "}
        <span style={{ color: ORANGE }}>
          {pedidoPorPagar?.total_estimado.toLocaleString()}
        </span>
      </div>

      <div style={{ marginTop: 16, marginBottom: 16 }}>
        <Checkbox
          label="Declarar billetes"
          checked={declarar}
          onChange={(checked) => setDeclarar(checked)}
        />
      </div>

      {declarar && (
        <>
          <div style={styles.grid}>
            {DENOMINATIONS.map((denom) => (
              <div key={denom} style={styles.cell}>
                <div>{denom.toLocaleString()}</div>
                <input
                  type="number"
                  min={0}
                  style={styles.input}
                  value={counts[denom] || ""}
                  onChange={(e) => handleCountChange(denom, e.target.value)}
                />
              </div>
            ))}
          </div>

          <div style={styles.summary}>
            Total Recibido:{" "}
            <span
              style={{
                color:
                  totalReceived >= Number(pedidoPorPagar?.total_estimado)
                    ? "#38A169"
                    : "#E53E3E",
              }}
            >
              {totalReceived.toLocaleString()}
            </span>
          </div>

          <div style={styles.summary}>
            Cambio:{" "}
            <span style={{ color: "#DD6B20" }}>{change.toLocaleString()}</span>
          </div>

          {change > 0 && (
            <div style={styles.summary}>
              <div>Devolver:</div>
              {Object.entries(returnBreakdown).map(([denom, cnt]) => (
                <div key={denom}>
                  {cnt} x {Number(denom).toLocaleString()}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div style={styles.cajaDatosExtra}>
        <div
          style={{
            textAlign: "center",
            marginTop: 24,
            marginBottom: 12,
            fontSize: 18,
            fontWeight: 600,
            fontFamily: "Lato, sans-serif",
            color: "#555",
          }}
        >
          <span>Datos opcionales</span>
        </div>
        <DatosOpcionales division={division} onUpdate={handleUpdateDivision} />
      </div>

      <footer
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 32,
        }}
      >
        <BotonRestaurante
          label="Cancelar"
          variacion="claro"
          onClick={cancelar}
        />
        <BotonRestaurante
          label={isSubmitting ? "Procesando..." : "Finalizar"}
          onClick={finalizar}
          disabled={isSubmitting}
        />
      </footer>

      {loading && <Spinner />}

      {showPdfModal && pdfUrl && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              width: "80%",
              height: "80%",
              borderRadius: 8,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ padding: 8, textAlign: "right" }}>
              <button
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: 18,
                  cursor: "pointer",
                }}
                onClick={handleClosePdfModal}
              >
                ✖
              </button>
            </div>
            <div style={{ flex: 1, overflow: "hidden" }}>
              <iframe
                src={pdfUrl}
                width="100%"
                height="100%"
                title="Factura PDF"
                style={{ border: "none" }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
