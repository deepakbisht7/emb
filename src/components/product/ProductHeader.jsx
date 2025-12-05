import { useState, useContext, useRef, useEffect, useMemo } from "react";
import { Modal, Button } from "react-bootstrap";
import { useRouter } from "next/router";

import { SelectedProductContext } from "../../context/Context";
import InquiryCard from "./inquiryCard";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

export default function ProductHeader({ data, images = [], onImageClick, device }) {
  const { setColor, setProductOption } = useContext(SelectedProductContext);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [colorName, setColorName] = useState("");
  const [modal, setModal] = useState(false);
  const sectionRef = useRef(null);
  const router = useRouter();

  const query = useMemo(
    () => ({
      product: data?.pageName,
    }),
    [data?.pageName]
  );

  const safeImages = Array.isArray(images) ? images : [];

  useEffect(() => {
    if (!safeImages.length) {
      return;
    }

    const { color } = router.query;
    const requestedIndex = color
      ? safeImages.findIndex((item) => item.colorName === color)
      : 0;
    const resolvedIndex = requestedIndex >= 0 ? requestedIndex : 0;
    const selectedColor = safeImages[resolvedIndex];
    const colorImages = selectedColor?.displayImages?.length
      ? selectedColor.displayImages
      : selectedColor?.images;

    if (colorImages?.length && typeof onImageClick === "function") {
      onImageClick(colorImages);
    }

    setSelectedImageIdx(resolvedIndex);
    setColorName(selectedColor?.colorName ?? "");
  }, [router.query?.color, safeImages, onImageClick]);

  const startCustomizing = () => {
    router.push({
      pathname: "/custom-designs",
      query,
    });
  };

  const handleImageClick = (idx) => {
    if (idx < 0 || idx >= safeImages.length) {
      console.warn(`Index "${idx}" is not valid`);
      return;
    }

    const selectedColor = safeImages[idx];
    const selectedColorImages = selectedColor?.displayImages?.length
      ? selectedColor.displayImages
      : selectedColor?.images;

    if (selectedColorImages?.length && typeof onImageClick === "function") {
      onImageClick(selectedColorImages);
    }

    if (typeof setColor === "function") {
      setColor(selectedColor?.colorName);
    }

    if (typeof setProductOption === "function") {
      setProductOption(selectedColor);
    }

    setSelectedImageIdx(idx);
    setColorName(selectedColor?.colorName ?? "");

    router.replace(
      {
        pathname: router.pathname,
        query: { ...router.query, color: selectedColor?.colorName },
      },
      undefined,
      { shallow: true }
    );
  };

  const scrollToSection = () => {
    if (!sectionRef.current) {
      return;
    }

    const offsetTop = sectionRef.current.offsetTop;
    const deviceType = device?.deviceType;
    const offset = deviceType === "mobile" ? 1600 : deviceType === "desktop" ? 940 : 0;

    window.scrollTo({
      top: offsetTop + offset,
      behavior: "smooth",
    });
  };

  const toggleModal = () => setModal((prev) => !prev);

  const capitalizeFirstLetter = (value = "") => value.replace(/\b\w/g, (char) => char.toUpperCase());

  const displayPrice = (offerPrice, MRP) => {
    const offerValue = Number(offerPrice) || 0;
    const mrpValue = Number(MRP) || null;

    if (mrpValue && mrpValue > offerValue) {
      const discountPercentage = Math.floor(((mrpValue - offerValue) / mrpValue) * 100);

      return (
        <div className="flex flex-wrap items-center justify-center gap-3 text-slate-900">
          <span className="text-4xl font-semibold">
            {currencyFormatter.format(offerValue)}
          </span>
          <span className="text-2xl font-medium text-slate-400 line-through">
            {currencyFormatter.format(mrpValue)}
          </span>
          <span className="rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-600">
            {discountPercentage}% off
          </span>
        </div>
      );
    }

    return (
      <span className="text-4xl font-semibold text-slate-900">
        {currencyFormatter.format(offerValue)}
      </span>
    );
  };

  const renderFeature = (icon, label) => (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white/80 px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
      <img src={icon} alt="feature icon" className="h-6 w-6" />
      <span>{label}</span>
    </div>
  );

  return (
    <>
      <Modal
        show={modal}
        onHide={toggleModal}
        centered
        dialogClassName="max-w-lg"
        contentClassName="!rounded-3xl !border-0 !p-0 !shadow-2xl"
      >
        <Modal.Header className="flex flex-col gap-2 rounded-t-3xl bg-gradient-to-r from-blue-50 to-white px-8 py-6">
          <h3 className="text-2xl font-semibold text-slate-900">The price may vary!</h3>
          <p className="text-sm text-slate-600">
            Understand what factors can change your final quotation.
          </p>
        </Modal.Header>
        <Modal.Body className="space-y-4 px-8 py-6 text-slate-700">
          <h6 className="text-base font-semibold">The shown price may vary depending on:</h6>
          <ul className="list-disc space-y-1 pl-5 text-sm font-medium text-slate-600">
            <li>Size of the design, image, or logo</li>
            <li>Number of colors in the design</li>
            <li>Quantity of the product</li>
            <li>Multiple placement of the design</li>
          </ul>
          <p className="text-sm">
            To get an exact quotation, tap <span className="font-semibold">Start Designing</span>, place your design in
            the designated area, and proceed with the guided wizard.
          </p>
        </Modal.Body>
        <Modal.Footer className="rounded-b-3xl bg-slate-50 px-8 py-4">
          <Button onClick={toggleModal} className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold">
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {data ? (
        <section className="mx-auto w-full max-w-6xl px-4 py-10 lg:py-14">
          <div className="rounded-[28px] border border-slate-100 bg-gradient-to-br from-white via-white/95 to-blue-50/40 p-6 text-center shadow-[0_25px_70px_rgba(15,23,42,0.08)] sm:p-8 lg:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-500">{data.pageName}</p>
            <h2 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">{data.name}</h2>
            <p className="mt-2 text-sm uppercase tracking-[0.2em] text-slate-500">
              Selected color: <span className="font-semibold text-slate-900">{capitalizeFirstLetter(colorName || "")}</span>
            </p>

            <div className="mt-6 flex flex-col items-center gap-4">
              {displayPrice(data.offerPrice, data.mrp)}
              <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-slate-600">
                <button
                  type="button"
                  onClick={toggleModal}
                  className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-blue-500 shadow-sm transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <i className="fa fa-info-circle text-lg" aria-hidden="true" />
                  <span>Pricing details</span>
                </button>
                <button
                  type="button"
                  onClick={scrollToSection}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-100 bg-white px-4 py-2 text-sm font-semibold text-amber-600 shadow-sm transition hover:border-amber-200 hover:bg-amber-50"
                >
                  <span>{data.clientRating ?? "4.9"}</span>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512" className="h-4 w-4 fill-amber-400">
                    <path d="M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z" />
                  </svg>
                  <span className="text-slate-500">{data.ratingCount ?? 0} reviews</span>
                </button>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/5 px-4 py-1 text-xs font-semibold text-slate-500">
                <img src="https://media.printshark.in/icon/64X64/discount.png" alt="discount" className="h-4 w-4" />
                <span>Get additional discount on bulk orders</span>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={startCustomizing}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-3 text-lg font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                Start Designing Now
              </button>
            </div>

            <div className="mt-10">
              <InquiryCard data={data} />
            </div>

            <div className="my-10 h-px w-full bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

            <div ref={sectionRef} className="mt-6 text-left">
              <div className="flex flex-col gap-3">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-500">Color library</p>
                <h3 className="text-2xl font-semibold text-slate-900">Choose your perfect shade</h3>
                <p className="text-sm text-slate-500">
                  {data.productOptions?.length ?? 0} curated color options with ready-to-preview thumbnails.
                </p>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {safeImages.length === 0 ? (
                  <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-12 text-center text-slate-500">
                    No color variations available currently.
                  </div>
                ) : (
                  safeImages.map((item, idx) => (
                    <button
                      key={item.colorName ?? idx}
                      type="button"
                      onClick={() => handleImageClick(idx)}
                      className={`group relative flex flex-col gap-3 rounded-2xl border px-3 pb-4 pt-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${
                        selectedImageIdx === idx
                          ? "border-blue-500 bg-white shadow-lg ring-2 ring-blue-500/20"
                          : "border-slate-100 bg-white/80"
                      }`}
                      aria-label={`Select product variant ${idx + 1}`}
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-slate-100">
                        <span
                          style={{
                            backgroundImage: `url(${item.displayImages?.length ? item.displayImages[0]?.imageUrl : item.images?.[0]?.imageUrl})`,
                          }}
                          className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-800">
                          {capitalizeFirstLetter(item.colorName ?? "")}
                        </p>
                        {selectedImageIdx === idx && (
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                            Selected
                          </span>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        </div>
      )}

      <div className="mx-auto mb-10 w-full max-w-5xl px-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {renderFeature("/premium-icon.png", "Premium Fabric")}
          {renderFeature("/safety-icon.png", "100% Secure Payment")}
          {renderFeature("/free-delivery-icon.png", "Free Delivery")}
        </div>
      </div>
    </>
  );
}
