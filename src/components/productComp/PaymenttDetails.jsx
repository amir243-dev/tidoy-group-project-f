import React, { useEffect, useState } from "react";
import logo from "../../assets/logo.png";
import profile from "../../assets/profilepic.png";
import drop from "../../assets/drop.png";
import { IoMdSearch } from "react-icons/io";
import productimg from "../../assets/productimg.png";
import alexa from "../../assets/Avatars Base.png";
import bed from "../../assets/bed.png";
import bath from "../../assets/bathtub.png";
import square from "../../assets/aspect_ratio.png";
import yes from "../../assets/local_parking.png";
import messg from "../../assets/notification.png";
import verified from "../../assets/verified2.png";
import check from "../../assets/calendar_month.png";
import people from "../../assets/people.png";
import tag from "../../assets/tag.png";
import paystack from "../../assets/paystack-logo.png";
import google from "../../assets/google.png";
import apple from "../../assets/apple.png";
import card from "../../assets/card.png";
import Footer from "../Footer";
import CardModal from "./CardModal";
import SuccessModal from "./SuccessModal";
import { useFilter } from "../../contexts/DateContext";
import Calendar from "react-calendar";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";

const PaymenttDetails = ({ setScreen }) => {
  const { id } = useParams();
  const [price, setPrice] = useState();
  const [property, setProperty] = useState(null); // full property details
  const [loading, setLoading] = useState(false);
  const [bookingId, setBookingId] = useState(null);

  const [modal, setModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [activeTab, setActiveTab] = useState(null); // "checkIn" or "checkOut"

  const {
    checkInDate,
    setCheckInDate,
    checkOutDate,
    setCheckOutDate,
    guestCount,
    updateGuestCount,
    apartmentType,
  } = useFilter();

  const handleDateSelect = (date) => {
    if (activeTab === "checkIn") {
      setCheckInDate(date);
    } else {
      setCheckOutDate(date);
    }
  };

  const handleClear = () => {
    if (activeTab === "checkIn") setCheckInDate(null);
    if (activeTab === "checkOut") setCheckOutDate(null);
  };

  const handleDone = () => {
    setShowCalendar(false);
  };

  const serviceFee = 4000;
  const nights = Math.ceil(
    (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24)
  );

  const totalPrice = price && nights ? price * nights + serviceFee : 0;

  useEffect(() => {
    const fetchProperty = async () => {
      if (id) {
        try {
          const response = await fetch(
            `https://tidoy-server.onrender.com/properties/${id}`
          );
          if (!response.ok) throw new Error("Failed to fetch property");

          const data = await response.json();
          setProperty(data); // save full property
          setPrice(data.pricePerNight); // set price per night
        } catch (error) {
          console.error("Error fetching property:", error);
        }
      }
    };
    fetchProperty();
  }, [id]);

  const handleCreateBooking = async () => {
    if (!id || !checkInDate || !checkOutDate || !guestCount) {
      toast("Please select dates and guest count.");
      return;
    }

    try {
      const res = await fetch(
        "https://backend-tidoy-payment-4.onrender.com/api/booking",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            propertyId: id,
            checkInDate: checkInDate.toISOString(),
            checkOutDate: checkOutDate.toISOString(),
            guestCount: guestCount,
            totalPrice, // Pass total price in Naira
          }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        setBookingId(data._id); // Store the created bookingId
        toast("Booking created successfully! Proceed to payment.");
        return data._id;
      } else {
        toast(data.error || "Failed to create booking");
      }
    } catch (err) {
      console.error("Booking creation error:", err);
      toast("Error creating booking");
    }
  };

  // 🔑 Handle Paystack Payment
  const handlePayment = async (id) => {
    const payId = id || bookingId;
    if (!payId) {
      toast("Please create a booking first.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        "https://backend-tidoy-payment-4.onrender.com/api/payment/initialize",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId: payId,
            email: "customer@email.com", // TODO: replace with actual user email
            amount: totalPrice * 100,
          }),
        }
      );

      const data = await res.json();
      console.log("Payment init response:", data); // 👈 debug

      if (res.ok && data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      } else {
        console.error("Payment init failed:", data);
        toast(data.error || data.message || "Failed to initialize payment");
      }
    } catch (err) {
      console.error("Payment init error:", err);
      toast("Error initializing payment");
    } finally {
      setLoading(false);
    }
  };

  // Trigger booking creation before payment
  const handleReserveAndPay = async () => {
    const newBookingId = await handleCreateBooking();
    if (newBookingId) {
      await handlePayment(newBookingId);
    }
  };

  console.log("price:", price, "nights:", nights, "fee:", serviceFee);

  return (
    <div>
      <div className="px-[100px]">
        <nav className="flex items-center mt-[18px] mb-[18px] ">
          <img src={logo} alt="" className="w-[186.08px] h-[64px]" />
          <div className="flex gap-[25px] ml-[30px] text-[18px]">
            <p>Discover</p>
            <p>Stay</p>
            <p>About</p>
          </div>
          <div>
            <input
              type="search"
              placeholder="where are you going?"
              className="border w-[260px] text-[14px] h-[38px] rounded-4xl ml-[220px] pt-[4px] pb-[4px] pl-[16px] bg-[#EDF1F5] text-[#A6A9AC]"
            />
            <IoMdSearch className="mt-[-26px] ml-[452px] text-[#A6A9AC]" />
          </div>

          <img src={profile} alt="" className="ml-[150px]" />
          <img src={drop} alt="" className="ml-[15px] " />
        </nav>
        {/* ==================================== */}

        <section className="flex gap-[15px] mt-[36px]">
          <div className="w-[704px] h-[941px]">
            <img
              src={property?.images?.[0]}
              alt=""
              className="w-[704px] h-[437px]"
            />
            <h2 className="text-[32px] font-bold "> {property?.title}</h2>
            <p className="text-[18px] text-[#858789] font-normal">
              {property?.area},{property?.city}
            </p>

            <div className="gap-[13px] text-[16px] text-[#2D2E2E]">
              <div className="flex items-center gap-[32px] mt-[8px]">
                {" "}
                <img src={bed} alt="" className="w-[16.67px] h-[11.67px " />
                <p className="ml-[-28px]">{property?.rooms} bedrooms</p>
                <img src={bath} alt="" className="w-[16.67px] h-[16.67px]" />
                <p className="ml-[-28px]">{property?.bathrooms} Bathrooms</p>
              </div>

              <div className="flex items-center gap-[32px] mt-[8px]">
                <img src={square} alt="" className="w-[18.33px] h-[15px]" />
                <p className="ml-[-28px]">{property?.size}sqm</p>
                <img
                  src={yes}
                  alt=""
                  className="w-[10.83px] h-[15px] ml-[48px]"
                />
                <p className="ml-[-28px]">{property?.parking ? "Yes" : "No"}</p>
              </div>
            </div>
            {/* ============ */}

            <div>
              <div className="mt-[35px] flex items-center gap-[8px]">
                <img src={alexa} alt="" className="w-[56px] h-[56px]" />

                <div className="">
                  <div className="flex items-center gap-[2px] w-[125px]">
                    <h2 className="font-bold">Adaline Alexa </h2>
                    <img src={verified} alt="" className="w-[12.67] h-[14px]" />
                  </div>
                  <p className="font-normal text-[#747677]">Administrator</p>
                </div>
                <img
                  src={messg}
                  alt=""
                  className="w-[22px] h-[22px] ml-[380px]"
                />
              </div>
              {/* ========== */}

              <h3 className="text-[22px] font-bold mt-[20px]">Description</h3>
              <p className="text-[#858789] w-[572px] h-[140px] leading-[26px]">
                {property?.description}
              </p>
              {/* <p className="mt-[6px] text-[16px]">Read more</p> */}
            </div>
          </div>

          {/* ============= */}

          <div className=" w-[508px] mr-[42px] h-[1032px] border rounded-xl border-[#EDF1F5]">
            <h1 className="font-bold text-[20px] ml-[20px] mt-[32px] text-[#2D2E2E]">
              Order Details
            </h1>
            <hr className="text-[#DCE0E4] w-[420px] mx-[25px]" />
            {/* ======= */}
            <Link>
              <div className="mt-[30px] mx-[20px] ">
                <p className="text-[14px] font-medium text-[#2D2E2E]">
                  Check-in
                </p>
                <img
                  src={check}
                  alt=""
                  onClick={() => {
                    setActiveTab("checkIn");
                    setShowCalendar(true);
                  }}
                  className="absolute mt-[15px] ml-[15px] cursor-pointer"
                />

                <input
                  type="text"
                  placeholder="Check-in"
                  value={checkInDate ? checkInDate.toDateString() : ""}
                  onClick={() => {
                    setActiveTab("checkIn");
                    setShowCalendar(true);
                  }}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="border border-[#C3C7CA] w-[472px] h-[48px] font-medium rounded-xl text-[#A6A9AC] pl-[40px] outline-none"
                />
              </div>
            </Link>
            {/* ===== */}
            <Link>
              <div
                onClick={() => {
                  setActiveTab("checkOut");
                  setShowCalendar(true);
                }}
                className="mt-[12px] mx-[20px] cursor-pointer"
              >
                <p className="text-[14px] font-medium text-[#2D2E2E]">
                  Check-out
                </p>
                <img
                  src={check}
                  alt=""
                  onClick={() => {
                    setActiveTab("checkOut");
                    setShowCalendar(true);
                  }}
                  className="absolute mt-[15px] ml-[15px] cursor-pointer"
                />
                <input
                  type="text"
                  placeholder="Check-out "
                  value={checkOutDate ? checkOutDate.toDateString() : ""}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="border border-[#C3C7CA] w-[472px] h-[48px] font-medium rounded-xl text-[#A6A9AC] pl-[40px] outline-none"
                />
              </div>
            </Link>
            {/* ===== */}
            <div className="mt-[12px] mx-[20px]">
              <p className="text-[14px] font-medium text-[#2D2E2E]">Guest</p>
              <img
                src={people}
                alt=""
                className="absolute mt-[15px] ml-[15px]"
              />
              <Link>
                <input
                  type="text"
                  placeholder="1"
                  value={guestCount.adults + guestCount.children}
                  className="border border-[#C3C7CA] w-[472px] h-[48px] font-medium rounded-xl text-[#A6A9AC] pl-[40px] outline-none"
                />
              </Link>
            </div>
            {/* =========== */}
            {/* Calendar Modal */}
            {showCalendar && (
              <div className="fixed inset-0 z-50 backdrop-blur-sm bg-[#2D2E2ECC] flex items-center justify-center">
                <div className="bg-white rounded-xl shadow-xl p-6 relative">
                  <div className="flex items-center justify-between my-4">
                    <h2 className="text-lg font-bold text-center">
                      When’s your trip?
                    </h2>

                    <img
                      src={close}
                      alt=""
                      onClick={() => setShowCalendar(false)}
                      className=" text-gray-500 hover:text-black text-lg"
                    />
                  </div>

                  <h2 className="text-lg font-bold text-[#2D2E2E] mb-4 text-center">
                    {activeTab === "checkIn"
                      ? "Select Check-in Date"
                      : "Select Check-out Date"}
                  </h2>

                  <Calendar
                    onChange={handleDateSelect}
                    value={activeTab === "checkIn" ? checkInDate : checkOutDate}
                    minDate={
                      activeTab === "checkOut" && checkInDate
                        ? checkInDate
                        : new Date()
                    }
                    className="rounded-xl p-2 text-[16px]"
                  />

                  <footer className="flex items-center mt-[80px] justify-between">
                    <button
                      className="w-[200.5px] border py-3 rounded-xl font-bold text-[#2D2E2E] text-[16px] border-[#DCE0E4]"
                      onClick={handleClear}
                    >
                      Clear
                    </button>
                    <button
                      onClick={handleDone}
                      className="py-3 rounded-xl w-[200.5px] bg-[#FF9A01] text-[16px] text-[#FFFFFF] font-bold"
                    >
                      Done
                    </button>
                  </footer>
                </div>
              </div>
            )}
            {/* ===== */}
            <p className="mt-[22px] text-[20px] font-bold text-[#2D2E2E] ml-[20px]">
              {" "}
              Price Details
            </p>
            <hr className="text-[#DCE0E4] w-[420px] mx-[25px]" />
            {/* ==== */}
            <div className="flex gap-86 mt-[7px]">
              <p className="font-normal ml-[20px] text-[#1C3F3A] text-[16px]">
                Price
              </p>
              <p className="font-medium text-[16px] text-[#2D2E2E]">
                {price ? `NGN${price}` : "Loading..."}
              </p>
            </div>
            {/* ==== */}
            <div className="flex gap-75 mt-[7px]">
              <p className="font-normal ml-[20px] text-[#1C3F3A] text-[16px]">
                Service fee
              </p>
              <p className="font-medium text-[16px] text-[#2D2E2E]">
                NGN {serviceFee}
              </p>
            </div>
            {/* ===== */}
            <div className="flex gap-76 mt-[8px]">
              <p className="font-bold ml-[20px] text-[#1C3F3A] text-[18px]">
                Total
              </p>
              <p className="font-bold text-[18px] text-[#2D2E2E]">
                NGN {totalPrice}
              </p>
            </div>
            {/* ==== */}
            <p className=" font-bold text-[20px] mt-[20px] ml-[20px] text-[#2D2E2E]">
              Promo
            </p>
            <hr className="mb-[25px] text-[#DCE0E4] w-[420px] mx-[25px]" />
            {/* ===== */}
            <img
              src={tag}
              alt=""
              className="absolute mt-[15px] ml-[35px]"
            />{" "}
            <input
              type="text"
              placeholder="Select Promo"
              className="ml-[20px] text-[16px]  border border-[#C3C7CA] w-[472px] h-[48px] font-medium rounded-xl text-[#A6A9AC] pl-[45px]"
            />
            <p className="mt-[32px] ml-[20px] text-[20px] font-bold text-[#2D2E2E] ">
              Payment Method
            </p>
            <hr className="text-[#DCE0E4] w-[420px] mx-[25px]" />
            {/* ====== */}
            <div className="mt-[15px] mx-[20px] ">
              <img
                src={paystack}
                alt=""
                className="absolute mt-[13px] ml-[13px] w-[24px] h-[24px] rounded-full"
              />
              <div className="flex items-center gap-80 w-[472px] h-[48px] border border-[#C3C7CA]  font-medium rounded-xl text-[#A6A9AC] pl-[45px]">
                <label for="General" className="">
                  Paystack
                </label>
                <input type="radio" name="General" class="general" />
              </div>
            </div>
            {/* ===== */}
            <div className="mt-[10px] mx-[20px] ">
              <img
                src={apple}
                alt=""
                className="absolute mt-[15px] ml-[17px]"
              />
              {/* <div className="flex items-center gap-78.5 w-[472px] h-[48px] border border-[#C3C7CA]  font-medium rounded-xl text-[#A6A9AC] pl-[45px]">
                <label for="General" className="">
                  Apple Pay
                </label>
                <input type="radio" name="General" class="general" />
              </div> */}
            </div>
            {/* ===== */}
            <div className="mt-[10px] mx-[20px] ">
              <img src={card} alt="" className="absolute mt-[15px] ml-[13px]" />
              <div
                onClick={() => setModal(true)}
                className="flex items-center gap-57 w-[472px] h-[48px] border border-[#C3C7CA]  font-medium rounded-xl text-[#A6A9AC] pl-[45px]"
              >
                <label for="General" className="">
                  Add debit/credit card
                </label>
                <input
                  type="radio"
                  name="General"
                  class="general"
                  className="text-blue-700"
                />
              </div>
            </div>
            <div className="flex ml-[20px] gap-77 mt-[25px]">
              <p className="text-[18px] font-normal text-[#1C3F3A]">Total</p>
              <p className="font-bold text-[18px]">NGN {totalPrice}</p>
            </div>
            <button
              onClick={handleReserveAndPay}
              disabled={loading || !checkInDate || !checkOutDate || !guestCount}
              className=" text-[18px] font-bold w-[472px] mx-[20px] mt-[30px] h-[52px] border bg-[#FF9A01] border-[#DCE0E4] p-auto rounded-3xl"
            >
              {loading ? "Processing..." : "Pay now"}
            </button>
          </div>
        </section>

        <Footer />
      </div>

      {modal && (
        <div>
          <CardModal onClose={() => setModal(false)} />
        </div>
      )}

      {showModal && (
        <div>
          <SuccessModal onClose={() => setShowModal(false)} />
        </div>
      )}
    </div>
  );
};

export default PaymenttDetails;
