import PackageForm, { type PackageFormData } from '@/components/admin/PackageForm';

export default function PackagesEdit({
    productId,
    form,
}: {
    productId: number;
    form: PackageFormData;
}) {
    return <PackageForm mode="edit" productId={productId} initialForm={form} />;
}
