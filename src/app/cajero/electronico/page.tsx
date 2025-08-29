"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import SimpleSelect from "@/components/ui/SimpleSelect";
import { ArrowLeft } from "lucide-react";
import { FONDO, ORANGE } from "../../../styles/colors";
import { toast } from "react-hot-toast";
import { useCuentasStore } from "@/stores/cuentaStore";
import { useFacturasStore } from "@/stores/facturasStore";
import Spinner from "@/components/feedback/Spinner";
import BotonRestaurante from "@/components/ui/Boton";
import { generarPayloadPago } from "@/utils/generarPagoPayload";
import InputField from "@/components/ui/InputField";
import { DatosOpcionales, IDataOpcional } from "@/components/DatosOpcionales";

export default function PagoElectronico() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const idx = searchParams.get("idx");
  const total = searchParams.get("total");
  const propina = searchParams.get("propina");
  const pedidoId = searchParams.get("pedidoId");
  const parsedIdx = Number(idx);
  const parsedTotal = Number(total);
  const parsedPropina = Number(propina);
  const { pagarPedido, loading } = useFacturasStore();
  const { traerCuentas, cuentas, loading: loadingCuentas } = useCuentasStore();
  const [cuenta, setCuenta] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [division, setDivision] = useState<IDataOpcional>({
    direccion: "",
    telefono: "",
    nota: "",
    dv: "",
  });

  useEffect(() => {
    traerCuentas();
  }, []);

  const handleUpdateDivision = (upd: Partial<IDataOpcional>) => {
    setDivision((prev: IDataOpcional) => ({ ...prev, ...upd }));
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    if (!cuenta) {
      toast.error("Por favor selecciona una cuenta bancaria.");
      return;
    }
    if (!pedidoId) {
      toast.error("No se encontró el ID del pedido.");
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
        pedidoId,
        idx: parsedIdx,
        division: divisionFinal, // enviamos los datos ya con valores por defecto si estaban vacíos
        total: parsedTotal - parsedPropina,
        esEfectivo: false,
        cuentaId: cuenta,
      });

      if (!result) {
        toast.error("No se encontró la información de pago.");
        return;
      }
      const exito = await pagarPedido(result.payload);

      if (!exito) {
        setIsSubmitting(false);
        return;
      }
      const apiResponse = await fetch("/api/actualizar-pago", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pedidoId,
          idx: parsedIdx,
        }),
      });

      if (!apiResponse.ok) {
        toast.error("Ocurrió un error al actualizar el estado de pago.");
        return;
      }

      toast.success("Pago registrado y actualizado correctamente.");
      router.push(`/tarjetas-por-pagar?pedidoId=${pedidoId}`);
    } catch (error) {
      console.error(error);
      toast.error("Ocurrió un error al procesar el pago.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: FONDO,
        padding: 32,
        fontFamily: "Lato, sans-serif",
      }}
    >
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
          onClick={() =>
            router.push(`/tarjetas-por-pagar?pedidoId=${pedidoId}`)
          }
          style={{ cursor: "pointer", stroke: ORANGE }}
        />
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#333" }}>
          Pago Electrónico
        </h1>
      </div>

      <div
        style={{ maxWidth: 480, margin: "0 auto", display: "grid", gap: 16 }}
      >
        <SimpleSelect
          label="Seleccione la cuenta"
          options={cuentas.map((c) => ({ id: c.id, nombre: c.nombre_banco }))}
          value={cuenta}
          onChange={(v) => setCuenta(v)}
          error={cuenta === ""}
        />

        <div>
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
          <DatosOpcionales
            division={division}
            onUpdate={handleUpdateDivision}
          />
        </div>

        <div
          style={{
            fontSize: 18,
            fontWeight: 600,
            marginTop: 20,
            color: "#333",
          }}
        >
          Total a pagar:{" "}
          <span style={{ color: ORANGE }}>{parsedTotal.toLocaleString()}</span>
        </div>

        <BotonRestaurante
          label={isSubmitting ? "Procesando..." : "Registrar pago"}
          onClick={handleSubmit}
          disabled={isSubmitting}
        />
      </div>
      {(loading || loadingCuentas) && <Spinner />}
    </div>
  );
}
