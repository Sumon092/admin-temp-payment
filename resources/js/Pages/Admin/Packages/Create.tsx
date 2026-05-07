import PackageForm, { type PackageFormData } from '@/components/admin/PackageForm';

export default function PackagesCreate({ form }: { form: PackageFormData }) {
    return <PackageForm mode="create" initialForm={form} />;
}
