import CouponForm, { type CouponFormFields } from '@/components/admin/CouponForm';

export default function CouponsEdit({
    couponId,
    currencies,
    initialForm,
}: {
    couponId: number;
    currencies: string[];
    initialForm: CouponFormFields;
}) {
    return (
        <CouponForm mode="edit" couponId={couponId} currencies={currencies} initialForm={initialForm} />
    );
}
