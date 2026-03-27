import Link from "next/link";

type Props = {
  searchParams: Promise<{ status?: string; reservation_id?: string }>;
};

export default async function CheckoutResultPage({ searchParams }: Props) {
  const { status } = await searchParams;
  const isSuccess = status === "success";

  return (
    <div className="max-w-md mx-auto mt-16 text-center p-6">
      {isSuccess ? (
        <>
          <div className="text-5xl mb-4">&#x2705;</div>
          <h1 className="text-2xl font-bold mb-2">予約が確定しました！</h1>
          <p className="text-gray-500 mb-6">
            予約内容はマイページから確認できます。
          </p>
        </>
      ) : (
        <>
          <div className="text-5xl mb-4">&#x274C;</div>
          <h1 className="text-2xl font-bold mb-2">決済がキャンセルされました</h1>
          <p className="text-gray-500 mb-6">
            もう一度お試しください。
          </p>
        </>
      )}

      <div className="flex gap-3 justify-center">
        <Link
          href="/mypage"
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
        >
          マイページへ
        </Link>
        <Link
          href="/"
          className="border border-gray-300 px-6 py-2 rounded-lg hover:bg-gray-50"
        >
          トップへ戻る
        </Link>
      </div>
    </div>
  );
}
