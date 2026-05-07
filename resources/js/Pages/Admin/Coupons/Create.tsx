import CouponForm, { type CouponFormFields } from '@/components/admin/CouponForm';

export default function CouponsCreate({
    currencies,
    initialForm,
}: {
    currencies: string[];
    initialForm: CouponFormFields;
}) {
    return <CouponForm mode="create" currencies={currencies} initialForm={initialForm} />;
}
