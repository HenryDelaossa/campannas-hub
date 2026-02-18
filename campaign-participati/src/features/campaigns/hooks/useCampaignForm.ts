import { useAuth } from "@/features/auth/hooks/use-auth";
import { useFormTemplates } from "@/features/form-templates/hooks/use-form-templates-api";
import { Campaign, FormField } from "@/shared/types";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useCreateCampaign, useUpdateCampaign } from "./use-campaigns-api";

interface UseCampaignFormProps {
  campaign: Campaign | null;
  open: boolean;
  onSuccess?: () => void;
  onOpenChange: (open: boolean) => void;
}

export function useCampaignForm({
  campaign,
  open,
  onSuccess,
  onOpenChange,
}: UseCampaignFormProps) {
  const { user } = useAuth();
  const createCampaign = useCreateCampaign();
  const updateCampaign = useUpdateCampaign();
  const { data: templatesData } = useFormTemplates({});
  const [loading, setLoading] = useState(false);
  const [showNewTemplateDialog, setShowNewTemplateDialog] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null,
  );
  // IDs de campos que vienen de la plantilla activa, para no borrar los manuales al cambiar de plantilla
  const [templateFieldIds, setTemplateFieldIds] = useState<Set<string>>(
    new Set(),
  );

  const templates = templatesData?.templates || [];

  const [formData, setFormData] = useState<Partial<Campaign>>({
    title: "",
    description: "",
    startDate: Date.now(),
    endDate: Date.now() + 30 * 24 * 60 * 60 * 1000,
    participantLimit: 100,
    formTemplateId: undefined,
    formFields: [],
    enabled: true,
  });

  const [newField, setNewField] = useState<
    Partial<FormField> & { optionsText?: string }
  >({
    label: "",
    type: "text",
    required: false,
    options: [],
    optionsText: "",
    placeholder: "",
  });

  useEffect(() => {
    if (campaign) {
      // si por alguna razón los campos no llegaron, los cargamos de la plantilla
      let fieldsToLoad = campaign.formFields ? [...campaign.formFields] : [];

      if (
        campaign.formTemplateId &&
        fieldsToLoad.length === 0 &&
        templates.length > 0
      ) {
        const template = templates.find(
          (t) => t.id === campaign.formTemplateId,
        );
        if (template) {
          fieldsToLoad = [...template.fields];
        }
      }

      setFormData({
        title: campaign.title,
        description: campaign.description,
        startDate: campaign.startDate,
        endDate: campaign.endDate,
        participantLimit: campaign.participantLimit,
        category: campaign.category,
        formTemplateId: campaign.formTemplateId,
        formFields: fieldsToLoad,
        enabled: campaign.enabled,
      });
      setSelectedTemplateId(campaign.formTemplateId || null);

      // cruzar contra la plantilla real para no marcar como templateFields los que el usuario agregó a mano
      if (campaign.formTemplateId && templates.length > 0) {
        const activeTemplate = templates.find(
          (t) => t.id === campaign.formTemplateId,
        );
        if (activeTemplate) {
          const templateIds = new Set(activeTemplate.fields.map((f) => f.id));
          // solo los que matchean con la plantilla
          const idsFromTemplate = new Set(
            fieldsToLoad.filter((f) => templateIds.has(f.id)).map((f) => f.id),
          );
          setTemplateFieldIds(idsFromTemplate);
        } else {
          setTemplateFieldIds(new Set());
        }
      } else {
        setTemplateFieldIds(new Set());
      }
    } else {
      setFormData({
        title: "",
        description: "",
        startDate: Date.now(),
        endDate: Date.now() + 30 * 24 * 60 * 60 * 1000,
        participantLimit: 100,
        formTemplateId: undefined,
        formFields: [],
        enabled: true,
      });
      setSelectedTemplateId(null);
      setTemplateFieldIds(new Set());
    }
  }, [campaign, open, templates]);

  const handleTemplateSelect = (templateId: string | null) => {
    setSelectedTemplateId(templateId);

    if (!templateId) {
      // quitar los de la plantilla pero dejar los que el usuario agregó manualmente
      setFormData((prev) => ({
        ...prev,
        formTemplateId: undefined,
        formFields: (prev.formFields || []).filter(
          (f) => !templateFieldIds.has(f.id),
        ),
      }));
      setTemplateFieldIds(new Set());
    } else {
      // cambio de plantilla: swap de campos de plantilla, los manuales se quedan
      const template = templates.find((t) => t.id === templateId);
      if (template) {
        const newTemplateFieldIds = new Set(template.fields.map((f) => f.id));
        setFormData((prev) => ({
          ...prev,
          formTemplateId: templateId,
          formFields: [
            // manuales primero, luego los de la plantilla nueva
            ...(prev.formFields || []).filter(
              (f) => !templateFieldIds.has(f.id),
            ),
            ...template.fields,
          ],
        }));
        setTemplateFieldIds(newTemplateFieldIds);
        toast.success(`Plantilla "${template.name}" cargada`);
      }
    }
  };

  const addFormField = () => {
    if (!newField.label) {
      toast.error("La etiqueta del campo es requerida");
      return;
    }

    // parsear opciones separadas por coma
    let processedOptions: Array<{ label: string; value: string }> | undefined;
    if (newField.type === "select") {
      if (!newField.optionsText?.trim()) {
        toast.error("Las opciones son requeridas para campos de tipo selector");
        return;
      }
      processedOptions = newField.optionsText
        .split(",")
        .map((opt) => {
          const trimmed = opt.trim();
          return { label: trimmed, value: trimmed };
        })
        .filter((opt) => opt.label);

      if (processedOptions.length === 0) {
        toast.error("Debes agregar al menos una opción válida");
        return;
      }
    }

    const field: FormField = {
      id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      label: newField.label,
      type: newField.type as FormField["type"],
      required: newField.required || false,
      options: processedOptions,
      placeholder: newField.placeholder,
    };

    setFormData((prev) => ({
      ...prev,
      formFields: [...(prev.formFields || []), field],
    }));

    setNewField({
      label: "",
      type: "text",
      required: false,
      options: [],
      optionsText: "",
      placeholder: "",
    });

    toast.success("Campo agregado");
  };

  const removeFormField = (index: number) => {
    setFormData((prev) => {
      const updatedFields =
        prev.formFields?.filter((_, i) => i !== index) || [];

      // si borraron el último campo, limpiar también la plantilla seleccionada
      if (updatedFields.length === 0) {
        setSelectedTemplateId(null);
        return {
          ...prev,
          formFields: updatedFields,
          formTemplateId: undefined,
        };
      }

      return {
        ...prev,
        formFields: updatedFields,
      };
    });
  };

  // drag & drop reorder
  const reorderFormFields = (newOrder: typeof formData.formFields) => {
    setFormData((prev) => ({ ...prev, formFields: newOrder }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    if (!formData.title || !formData.description) {
      toast.error("Título y descripción son requeridos");
      return;
    }

    setLoading(true);

    try {
      // currentParticipants lo maneja el backend
      const { currentParticipants, ...campaignData } = formData as any;

      // si las fechas no cubren hoy, no tiene sentido dejarla habilitada
      const now = Date.now();
      const isInDateRange =
        campaignData.startDate <= now && campaignData.endDate >= now;

      if (campaignData.enabled && !isInDateRange) {
        campaignData.enabled = false;
        toast.info(
          "La campaña se creará deshabilitada porque las fechas no estan en rango con la fecha actual. Puedes habilitarla una vez que las fechas esten en rango.",
        );
      }

      if (campaign) {
        await updateCampaign.mutateAsync({
          id: campaign.id,
          data: campaignData,
        });
      } else {
        await createCampaign.mutateAsync(campaignData);
      }

      setLoading(false);
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      setLoading(false);
    }
  };

  return {
    formData,
    setFormData,
    newField,
    setNewField,
    templates,
    selectedTemplateId,
    loading,
    showNewTemplateDialog,
    setShowNewTemplateDialog,
    handleTemplateSelect,
    addFormField,
    removeFormField,
    reorderFormFields,
    handleSubmit,
  };
}
