/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/admin/pages/AdminMerchEditorPage.jsx
 * Modulo principal: src/merch/admin
 * Rol del fichero: Pantalla React del dominio merch frontend. Presenta la ruta o vista operativa asociada a admin merch editor page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/merch/components/MerchItemEditorForm.jsx
 * - apps/web/src/merch/hooks/useCreateMerchItemMutation.js
 * - apps/web/src/merch/hooks/useMerchItemDetailQuery.js
 * - apps/web/src/merch/hooks/useUpdateMerchItemMutation.js
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/shared/hooks/useStatusFeedback.js
 *
 * Puntos de entrada / bloques principales:
 * - AdminMerchEditorPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link, useNavigate, useParams } from "react-router-dom";
import { MerchItemEditorForm } from "../../components/MerchItemEditorForm.jsx";
import { useCreateMerchItemMutation } from "../../hooks/useCreateMerchItemMutation.js";
import { useMerchItemDetailQuery } from "../../hooks/useMerchItemDetailQuery.js";
import { useUpdateMerchItemMutation } from "../../hooks/useUpdateMerchItemMutation.js";
import { StatusNotice } from "../../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../../shared/hooks/usePageMetadata.js";
import { useStatusFeedback } from "../../../shared/hooks/useStatusFeedback.js";

export function AdminMerchEditorPage() {
  const navigate = useNavigate();
  const { itemId = "" } = useParams();
  const isEditMode = Boolean(itemId);
  const createMerchItemMutation = useCreateMerchItemMutation();
  const updateMerchItemMutation = useUpdateMerchItemMutation();
  const merchItemDetailQuery = useMerchItemDetailQuery(itemId, isEditMode);
  const { status, setStatus } = useStatusFeedback();
  const initialItem = isEditMode ? merchItemDetailQuery.data ?? null : null;
  const isPending = createMerchItemMutation.isPending || updateMerchItemMutation.isPending;

  async function handleSubmit(payload) {
    try {
      const result = isEditMode
        ? await updateMerchItemMutation.mutateAsync({
            itemId,
            payload
          })
        : await createMerchItemMutation.mutateAsync(payload);

      navigate("/panel/merch", {
        replace: false,
        state: {
          adminMerchStatus: {
            tone: "success",
            message: result.message
          }
        }
      });

      return result;
    } catch (mutationError) {
      const normalizedError =
        mutationError instanceof Error
          ? mutationError
          : new Error(isEditMode ? "No se pudo actualizar el articulo." : "No se pudo crear el articulo.");

      setStatus({
        tone: "warning",
        message: normalizedError.message
      });

      throw normalizedError;
    }
  }

  usePageMetadata({
    title: isEditMode ? "Editar articulo" : "Anadir articulo",
    description: isEditMode
      ? "Edicion administrativa de un articulo ya existente."
      : "Creacion administrativa de un nuevo articulo."
  });

  if (isEditMode && merchItemDetailQuery.isLoading) {
    return (
      <section className="admin-merch-editor-page" aria-labelledby="admin-merch-editor-title">
        <div className="admin-merch-composer-head">
          <div>
            <p className="eyebrow">Tienda</p>
            <h1 id="admin-merch-editor-title">Cargando articulo...</h1>
          </div>
          <Link className="button button-secondary" to="/panel/merch">
            Volver al listado
          </Link>
        </div>
      </section>
    );
  }

  if (isEditMode && (merchItemDetailQuery.isError || !initialItem)) {
    return (
      <section className="admin-merch-editor-page" aria-labelledby="admin-merch-editor-title">
        <div className="admin-merch-composer-head">
          <div>
            <p className="eyebrow">Tienda</p>
            <h1 id="admin-merch-editor-title">No hemos podido abrir este articulo</h1>
          </div>
          <Link className="button button-secondary" to="/panel/merch">
            Volver al listado
          </Link>
        </div>

        <StatusNotice tone="warning">
          {merchItemDetailQuery.error instanceof Error
            ? merchItemDetailQuery.error.message
            : "El articulo no esta disponible para editarlo ahora mismo."}
        </StatusNotice>
      </section>
    );
  }

  return (
    <section className="admin-merch-editor-page" aria-labelledby="admin-merch-editor-title">
      <div className="admin-merch-composer-head">
        <div>
          <p className="eyebrow">Tienda</p>
          <h1 id="admin-merch-editor-title">{isEditMode ? "Editar articulo" : "Anadir articulo"}</h1>
        </div>
        <Link className="button button-secondary" to="/panel/merch">
          Volver al listado
        </Link>
      </div>

      {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

      <section className="event-studio-section admin-merch-editor-shell">
        <MerchItemEditorForm
          initialItem={initialItem}
          mode={isEditMode ? "edit" : "create"}
          pending={isPending}
          submitLabel={isEditMode ? "Guardar cambios" : "Crear articulo"}
          onCancel={() => navigate("/panel/merch")}
          onSubmit={handleSubmit}
        />
      </section>
    </section>
  );
}
