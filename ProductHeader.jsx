import { useState, useContext, useRef, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import { SelectedProductContext } from "../../context/Context";
import InquiryCard from "./inquiryCard";
import { useRouter } from "next/router";

const FALLBACK_SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"];

const FEATURE_STRIP = [
  { icon: "/premium-icon.png", label: "Premium Fabric", helper: "Soft & long-lasting" },
  { icon: "/safety-icon.png", label: "100% Secure Payment", helper: "Trusted checkout" },
  { icon: "/free-delivery-icon.png", label: "Free Delivery", helper: "Pan-India shipping" }
];

export default function ProductHeader({ data, images, onImageClick, device }) {
  const productContext = useContext(SelectedProductContext) || {};
  const { setColor, setProductOption } = productContext;

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [modal, setModal] = useState(false);
  const [colorName, setColorName] = useState("");
  const sectionRef = useRef(null);
  const router = useRouter();
  const sizeOptions = data?.sizeOptions?.length ? data.sizeOptions : FALLBACK_SIZES;
  const [selectedSize, setSelectedSize] = useState(sizeOptions[0] || "");

  const query = {
    product: data?.pageName || ""
  };

  useEffect(() => {
    if (sizeOptions.length) {
      setSelectedSize(sizeOptions[0]);
    }
  }, [sizeOptions]);

  const getSwatchTone = (item) => {
    if (!item) return null;
    const candidates = [item.hexCode, item.colorCode, item.colorHex, item.color];
    const tone = candidates.find((value) => typeof value === "string" && value.trim().startsWith("#"));
    return tone || null;
  };

  const getSwatchImage = (item) => {
    return (
      item?.swatchImage ||
      item?.displayImages?.[0]?.imageUrl ||
      item?.images?.[0]?.imageUrl ||
      null
    );
  };

  const startCustomizing = () => {
    router.push(
      {
        pathname: "/custom-designs",
        query
      }
    );
  };

  const handleColorSelection = (idx) => {
    if (!Array.isArray(images) || idx < 0 || idx >= images.length) {
      return;
    }

    const selectedColor = images[idx];
    const selectedColorImages = selectedColor.displayImages?.length > 0
      ? selectedColor.displayImages
      : selectedColor.images;

    onImageClick?.(selectedColorImages);
    setSelectedImageIdx(idx);
    setColorName(selectedColor.colorName || "");

    if (typeof setColor === "function") {
      setColor(selectedColor.colorName || selectedColor);
    }

    if (typeof setProductOption === "function") {
      setProductOption(selectedColor);
    }
  };

  useEffect(() => {
    if (!Array.isArray(images) || !images.length) {
      return;
    }

    const queryColor = router.query?.color;

    if (queryColor && images.some((item) => item.colorName === queryColor)) {
      const colorIndex = images.findIndex((item) => item.colorName === queryColor);
      handleColorSelection(colorIndex);
    } else {
      handleColorSelection(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.query?.color, images]);

  const handleImageClick = (idx) => {
    handleColorSelection(idx);

    router.replace(
      {
        pathname: router.pathname,
        query: { ...router.query, color: images[idx]?.colorName }
      },
      undefined,
      { shallow: true }
    );
  };

  const scrollToSection = () => {
    if (!sectionRef.current || !device?.deviceType) {
      return;
    }

    const offsetTop = sectionRef.current.offsetTop;
    const scrollPosition = device.deviceType === "mobile"
      ? offsetTop + 1600
      : device.deviceType === "desktop"
        ? offsetTop + 940
        : offsetTop;

    window.scrollTo({
      top: scrollPosition,
      behavior: "smooth"
    });
  };

  const toggleModal = () => setModal((prev) => !prev);

  const capitalizeFirstLetter = (value = "") => value.replace(/\b\w/g, (char) => char.toUpperCase());

  const ratingValue = Number(data?.clientRating ?? 0) || 0;
  const ratingCount = data?.ratingCount ?? 0;
  const offerPrice = Number(data?.offerPrice ?? 0) || 0;
  const mrp = Number(data?.mrp ?? offerPrice) || offerPrice;
  const hasDiscount = mrp > offerPrice;
  const discountPercent = hasDiscount ? Math.round(((mrp - offerPrice) / mrp) * 100) : 0;
  const priceRangeMin = Number(data?.offerPriceMin ?? offerPrice) || offerPrice;
  const priceRangeMax = Number(data?.offerPriceMax ?? mrp) || mrp;
  const showRange = priceRangeMax && priceRangeMax !== priceRangeMin;
  const priceRangeLabel = showRange
    ? `₹${priceRangeMin.toFixed(2)} - ₹${priceRangeMax.toFixed(2)}`
    : `₹${priceRangeMin.toFixed(2)}`;
  const colorCount = Array.isArray(images) ? images.length : 0;
  const categoryLabel = data?.categoryLabel || data?.category || "T-Shirts & Polos";

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => {
      const isFilled = rating >= index + 1;
      return (
        <svg
          key={index}
          className={`star ${isFilled ? "filled" : ""}`}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 576 512"
        >
          <path d="M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z" />
        </svg>
      );
    });
  };

  const handleSizeSelect = (size) => setSelectedSize(size);

  return (
    <>
      <style jsx>{`
        .product-header-wrapper {
          background: #f7f9fc;
          padding: clamp(1.5rem, 4vw, 3rem);
          border-radius: 24px;
          border: 1px solid #edf1f7;
          box-shadow: 0 20px 65px rgba(15, 23, 42, 0.08);
          margin-top: 1.5rem;
        }

        .category-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: #fff6e5;
          color: #d97706;
          padding: 0.3rem 0.9rem;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .product-title {
          font-size: clamp(1.8rem, 4vw, 2.85rem);
          font-weight: 700;
          color: #111827;
          margin-top: 0.75rem;
          margin-bottom: 0.75rem;
        }

        .rating-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.45rem 0.85rem;
          background: #fff;
          border: 1px solid #e4e7ec;
          border-radius: 999px;
          cursor: pointer;
          transition: box-shadow 0.2s ease;
        }

        .rating-pill:hover {
          box-shadow: 0 10px 30px rgba(17, 24, 39, 0.08);
        }

        .rating-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .star {
          width: 18px;
          height: 18px;
          fill: #facc15;
          opacity: 0.35;
        }

        .star.filled {
          opacity: 1;
        }

        .rating-value {
          font-weight: 700;
          color: #111827;
        }

        .rating-count {
          color: #475467;
          font-size: 0.95rem;
        }

        .price-block {
          margin-top: 1.4rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .price-value {
          font-size: clamp(2.4rem, 5vw, 3rem);
          font-weight: 700;
          color: #101828;
        }

        .mrp {
          font-size: 1.1rem;
          color: #98a2b3;
          text-decoration: line-through;
        }

        .discount-pill {
          background: rgba(255, 99, 99, 0.12);
          color: #d92d20;
          font-weight: 700;
          padding: 0.25rem 0.75rem;
          border-radius: 999px;
          font-size: 0.9rem;
        }

        .info-button {
          border: none;
          background: transparent;
          color: #0397f6;
          font-size: 1.2rem;
          cursor: pointer;
        }

        .price-range {
          color: #475467;
          margin-top: 0.15rem;
          font-weight: 500;
        }

        .quality-card {
          margin-top: 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.85rem;
          background: #fff;
          border-radius: 18px;
          border: 1px solid #eceff5;
          padding: 0.9rem 1.25rem;
        }

        .quality-card .feature-icon {
          width: 42px;
          height: 42px;
        }

        .quality-title {
          font-weight: 700;
          margin-bottom: 0.1rem;
          color: #101828;
        }

        .quality-meta {
          margin: 0;
          font-size: 0.95rem;
          color: #475467;
        }

        .offers-row {
          margin-top: 1rem;
          display: flex;
          align-items: center;
          gap: 0.4rem;
          color: #101828;
        }

        .offers-row img {
          height: 20px;
        }

        .offers-copy {
          color: #f04438;
          font-weight: 600;
          font-size: 0.95rem;
        }

        .selector-block {
          margin-top: 2rem;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 700;
          color: #101828;
        }

        .section-meta {
          color: #475467;
          font-size: 0.95rem;
          font-weight: 500;
        }

        .selected-label {
          margin-top: 0.25rem;
          color: #475467;
          font-size: 0.9rem;
        }

        .color-grid {
          margin-top: 1rem;
          display: flex;
          flex-wrap: wrap;
          gap: 1rem 1.4rem;
        }

        .color-chip-wrapper {
          text-align: center;
          width: 72px;
        }

        .color-chip {
          border: none;
          background: transparent;
          cursor: pointer;
          padding: 0;
        }

        .color-swatch {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          border: 2px solid transparent;
          background-size: cover;
          background-position: center;
          box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
          background-color: #f2f4f7;
        }

        .color-chip.active .color-swatch {
          border-color: #f7a600;
          box-shadow: 0 0 0 4px rgba(247, 166, 0, 0.25);
        }

        .color-label {
          margin-top: 0.35rem;
          font-size: 0.82rem;
          color: #475467;
          display: block;
        }

        .size-grid {
          margin-top: 1rem;
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
        }

        .size-pill {
          min-width: 56px;
          height: 46px;
          border-radius: 12px;
          border: 1px solid #d0d5dd;
          background: #fff;
          font-weight: 600;
          color: #101828;
          transition: all 0.2s ease;
        }

        .size-pill.is-active {
          border-color: #0397f6;
          background: #e7f3ff;
          color: #0397f6;
          box-shadow: 0 10px 25px rgba(3, 151, 246, 0.25);
        }

        .size-guide {
          border: none;
          background: transparent;
          color: #f97316;
          font-weight: 600;
          cursor: pointer;
        }

        .action-row {
          margin-top: 2.5rem;
          display: flex;
          justify-content: center;
        }

        .primary-cta {
          width: 100%;
          max-width: 360px;
          height: 56px;
          border-radius: 14px;
          border: none;
          background: linear-gradient(90deg, #ffb347, #ffcc33);
          color: #111827;
          font-size: 1.05rem;
          font-weight: 700;
          box-shadow: 0 25px 45px rgba(255, 179, 71, 0.35);
        }

        .feature-strip {
          margin-top: 2.25rem;
          display: flex;
          flex-wrap: wrap;
          gap: 1.5rem;
          background: #fff;
          border: 1px solid #eceff5;
          border-radius: 18px;
          padding: 1rem 1.5rem;
        }

        .feature-pill {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          flex: 1;
          min-width: 180px;
        }

        .feature-pill img {
          width: 36px;
          height: 36px;
        }

        .feature-pill span {
          display: block;
          font-weight: 600;
          color: #101828;
        }

        .feature-pill p {
          margin: 0;
          font-size: 0.85rem;
          color: #475467;
        }

        @media (max-width: 768px) {
          .product-header-wrapper {
            padding: 1.5rem;
          }

          .price-block {
            flex-direction: column;
            align-items: flex-start;
          }

          .primary-cta {
            max-width: 100%;
          }
        }
      `}</style>

      <Modal show={modal} onHide={toggleModal}>
        <Modal.Header style={{ width: "375px" }}>
          <h3 style={{ fontFamily: "Arial" }}>The price may vary!</h3>
        </Modal.Header>
        <Modal.Body>
          <h6 style={{ fontFamily: "Arial" }} className="fw-bolder">
            The shown price may vary depending upon the followings:
          </h6>
          <ul style={{ listStyleType: "disc", color: "#000000", marginLeft: "12px" }}>
            <li>Size of Design/image or logo.</li>
            <li>Number of Colors in Design.</li>
            <li>Quantity of the Product.</li>
            <li>Multiple placement of Design.</li>
          </ul>
          <h6 style={{ fontFamily: "Arial", marginTop: "18px", fontWeight: "100" }}>
            <b>
              To get the exact quotation, please click on the <b>'Start Designing'</b> button and place your design within the
              designated area and proceed.
            </b>
          </h6>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={toggleModal}>Close</Button>
        </Modal.Footer>
      </Modal>

      {data ? (
        <div className="container">
          <div className="product-header-wrapper">
            <div className="category-pill">{categoryLabel}</div>
            <h2 className="product-title">{data.name}</h2>
            <div className="rating-row">
              <button type="button" className="rating-pill" onClick={scrollToSection}>
                <div className="stars">{renderStars(ratingValue)}</div>
                <span className="rating-value">{ratingValue.toFixed(1)}</span>
                <span className="rating-count">({ratingCount} reviews)</span>
              </button>
            </div>

            <div className="price-block">
              <div className="price-value">₹{offerPrice.toFixed(2)}</div>
              {hasDiscount && (
                <>
                  <span className="mrp">₹{mrp.toFixed(2)}</span>
                  <span className="discount-pill">{discountPercent}% OFF</span>
                </>
              )}
              <button className="info-button" type="button" onClick={toggleModal}>
                <i className="fa fa-info-circle" />
              </button>
            </div>
            <p className="price-range">Price Range: {priceRangeLabel}</p>

            <div className="quality-card">
              <img src="/premium-icon.png" className="feature-icon" alt="quality icon" />
              <div>
                <p className="quality-title">100% Pure Cotton</p>
                <p className="quality-meta">220 GSM • Eco-Friendly • Breathable</p>
              </div>
            </div>

            <div className="offers-row">
              <img src="https://media.printshark.in/icon/64X64/discount.png" alt="discount" />
              <span>Offers</span>
              <span className="offers-copy">Get Additional Discount on Bulk Orders</span>
            </div>

            <div className="selector-block" ref={sectionRef}>
              <div className="section-heading">
                <span>Select Color</span>
                <span className="section-meta">{colorCount} colour options</span>
              </div>
              <p className="selected-label">
                {colorName ? `Selected: ${capitalizeFirstLetter(colorName)}` : "Choose a colour to preview"}
              </p>
              <div className="color-grid">
                {Array.isArray(images) && images.length ? (
                  images.map((item, idx) => {
                    const swatchColor = getSwatchTone(item);
                    const swatchImage = getSwatchImage(item);
                    const swatchStyle = swatchColor
                      ? { backgroundColor: swatchColor }
                      : swatchImage
                        ? { backgroundImage: `url(${swatchImage})` }
                        : {};
                    const isActive = idx === selectedImageIdx;

                    return (
                      <div key={`${item.colorName || idx}`} className="color-chip-wrapper">
                        <button
                          type="button"
                          className={`color-chip ${isActive ? "active" : ""}`}
                          onClick={() => handleImageClick(idx)}
                          aria-label={`Select ${item.colorName || `variant ${idx + 1}`}`}
                        >
                          <span className="color-swatch" style={swatchStyle} />
                        </button>
                        <span className="color-label">{capitalizeFirstLetter(item.colorName || "Color")}</span>
                      </div>
                    );
                  })
                ) : (
                  <p className="selected-label">Colour options will appear soon.</p>
                )}
              </div>
            </div>

            <div className="selector-block">
              <div className="section-heading">
                <span>Select Size</span>
                <button type="button" className="size-guide" onClick={scrollToSection}>
                  Size Guide
                </button>
              </div>
              <div className="size-grid">
                {sizeOptions.map((size) => (
                  <button
                    type="button"
                    key={size}
                    className={`size-pill ${selectedSize === size ? "is-active" : ""}`}
                    onClick={() => handleSizeSelect(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="action-row">
              <button type="button" className="primary-cta" onClick={startCustomizing}>
                Start Designing Now
              </button>
            </div>

            <div className="inquiry-wrapper">
              <InquiryCard data={data} />
            </div>

            <div className="feature-strip">
              {FEATURE_STRIP.map((feature) => (
                <div className="feature-pill" key={feature.label}>
                  <img src={feature.icon} alt={feature.label} />
                  <div>
                    <span>{feature.label}</span>
                    <p>{feature.helper}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="d-flex justify-content-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}
    </>
  );
}
