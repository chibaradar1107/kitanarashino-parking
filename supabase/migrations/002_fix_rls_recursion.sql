-- RLS無限再帰の修正
-- profiles テーブルの管理者ポリシーが自己参照で無限ループするため
-- SECURITY DEFINER 関数で回避する

-- 管理者チェック関数（RLSをバイパスして実行）
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- profiles テーブルの管理者ポリシーを修正
DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;
CREATE POLICY "Admins can read all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin());

-- parking_lots テーブルの管理者ポリシーを修正
DROP POLICY IF EXISTS "Admins can manage parking lots" ON public.parking_lots;
CREATE POLICY "Admins can manage parking lots"
  ON public.parking_lots FOR ALL
  USING (public.is_admin());

-- parking_spaces テーブルの管理者ポリシーを修正
DROP POLICY IF EXISTS "Admins can manage parking spaces" ON public.parking_spaces;
CREATE POLICY "Admins can manage parking spaces"
  ON public.parking_spaces FOR ALL
  USING (public.is_admin());

-- reservations テーブルの管理者ポリシーを修正
DROP POLICY IF EXISTS "Admins can read all reservations" ON public.reservations;
CREATE POLICY "Admins can read all reservations"
  ON public.reservations FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update reservations" ON public.reservations;
CREATE POLICY "Admins can update reservations"
  ON public.reservations FOR UPDATE
  USING (public.is_admin());

-- payments テーブルの管理者ポリシーを修正
DROP POLICY IF EXISTS "Admins can read all payments" ON public.payments;
CREATE POLICY "Admins can read all payments"
  ON public.payments FOR SELECT
  USING (public.is_admin());

-- fee_settings テーブルの管理者ポリシーを修正
DROP POLICY IF EXISTS "Admins can update fee settings" ON public.fee_settings;
CREATE POLICY "Admins can update fee settings"
  ON public.fee_settings FOR UPDATE
  USING (public.is_admin());
