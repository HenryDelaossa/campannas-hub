import { Campaign, FormField, FormFieldType } from "@/shared/types";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useFormTemplates } from "../../../form-templates/hooks/use-form-templates-api";
import {
  useCreateCampaign,
  useUpdateCampaign,
} from "../../hooks/use-campaigns-api";

interface UseCampaignFormProps {
  campaign: Campaign | null;
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function useCampaignForm({
  campaign,
  open,
  onClose,
  onSuccess,
}: UseCampaignFormProps) {
  const createCampaign = useCreateCampaign();
  const updateCampaign = useUpdateCampaign();
  const { data: templatesData } = useFormTemplates({});
  const [loading, setLoading] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");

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

  const [newField, setNewField] = useState<Partial<FormField>>({
    label: "",
    type: "text",
    required: false,
    options: [],
    placeholder: "",
  });

  useEffect(() => {
    if (campaign) {
      setFormData({
        title: campaign.title,
        description: campaign.description,
        startDate: campaign.startDate,
        endDate: campaign.endDate,
        participantLimit: campaign.participantLimit,
        formTemplateId: campaign.formTemplateId,
        formFields: [...campaign.formFields],
        enabled: campaign.enabled,
      });
      setSelectedTemplateId(campaign.formTemplateId || "");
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
      setSelectedTemplateId("");
    }
  }, [campaign, open]);

  const handleTemplateSelect = (templateId: string | null) => {
    setSelectedTemplateId(templateId || "");

    // Sin plantilla (null, vacío o "custom"): limpiar tanto el ID como los campos cargados
    if (!templateId || templateId === "custom") {
      // Sin plantilla: limpiar tanto el ID como los campos cargados
      setFormData((prev) => ({
        ...prev,
        formTemplateId: undefined,
        formFields: [],
      }));
    } else if (templateId) {
      const template = templates.find((t) => t.id === templateId);
      if (template) {
        // Nueva plantilla: reemplazar campos anteriores (no acumular)
        setFormData((prev) => ({
          ...prev,
          formTemplateId: templateId,
          formFields: [...template.fields],
        }));
        toast.success(`Plantilla "${template.name}" cargada`);
      }
    }
  };

  const addFormField = () => {
    if (!newField.label) {
      toast.error("La etiqueta del campo es requerida");
      return;
    }

    const field: FormField = {
      id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      label: newField.label,
      type: newField.type as FormFieldType,
      required: newField.required || false,
      options: newField.type === "select" ? newField.options : undefined,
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
      placeholder: "",
    });
  };

  const removeFormField = (fieldId: string) => {
    setFormData((prev) => ({
      ...prev,
      formFields: prev.formFields?.filter((f) => f.id !== fieldId),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      toast.error("Título y descripción son requeridos");
      return;
    }

    if (formData?.formFields?.length === 0) {
      toast.error("Agrega al menos un campo al formulario");
      return;
    }

    setLoading(true);

    try {
      const { currentParticipants, ...campaignData } = formData as any;

      if (campaign) {
        await updateCampaign.mutateAsync({
          id: campaign.id,
          data: campaignData,
        });
      } else {
        await createCampaign.mutateAsync(campaignData);
      }

      setLoading(false);
      onClose();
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
    handlers: {
      handleTemplateSelect,
      addFormField,
      removeFormField,
      handleSubmit,
    },
  };
}
