import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, AlertCircle, Zap, LineChart, Headset, Wallet2 } from "lucide-react";
import { wizardSchema, WIZARD_STEP_FIELDS } from "../utils/validationSchemas";
import api from "../api/axios";
import Stepper from "./signup/Stepper";
import StepPersonalDetails from "./signup/StepPersonalDetails";
import StepBusinessDetails from "./signup/StepBusinessDetails";
import StepDocuments, { DOCUMENT_SLOTS } from "./signup/StepDocuments";
import StepBankDetails from "./signup/StepBankDetails";
import StepReview from "./signup/StepReview";
import RegistrationSuccessModal from "./signup/RegistrationSuccessModal";
import logo from "../assets/food_mytra_exact.svg";
const STEP_TITLES = [{
  title: "Personal Details",
  subtitle: "Enter your personal information to get started"
}, {
  title: "Business Details",
  subtitle: "Tell us about your business"
}, {
  title: "Upload Documents",
  subtitle: "Upload necessary documents for verification"
}, {
  title: "Bank Details",
  subtitle: "Enter your bank account information"
}, {
  title: "Review Your Details",
  subtitle: "Please review all details before registering"
}];
const FEATURES = [{
  icon: Zap,
  title: "Instant activation and listing"
}, {
  icon: LineChart,
  title: "Real-time analytics and reports"
}, {
  icon: Headset,
  title: "Dedicated merchant support"
}, {
  icon: Wallet2,
  title: "Same-day settlement cycles"
}];
export default function SignupWizard({
  onNavigateToLogin
}) {
  const [step, setStep] = useState(1);
  const [documents, setDocuments] = useState({});
  const [docErrors, setDocErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    watch,
    formState: {
      errors
    }
  } = useForm({
    resolver: zodResolver(wizardSchema),
    mode: "onSubmit",
    defaultValues: {
      fullName: "",
      mobileNumber: "",
      email: "",
      password: "",
      confirmPassword: "",
      businessName: "",
      businessType: "",
      gstNumber: "",
      fssaiNumber: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      accountHolderName: "",
      bankName: "",
      accountNumber: "",
      confirmAccountNumber: "",
      ifscCode: "",
      upiId: "",
      agreeToTerms: false
    }
  });
  const values = watch();
  const handleDocumentChange = (key, file) => {
    setDocuments(prev => {
      const next = {
        ...prev
      };
      if (file) next[key] = file;else delete next[key];
      return next;
    });
    setDocErrors(prev => {
      const next = {
        ...prev
      };
      delete next[key];
      return next;
    });
  };
  const validateDocuments = () => {
    const errs = {};
    DOCUMENT_SLOTS.forEach(slot => {
      if (!documents[slot.key]) errs[slot.key] = "Required";
    });
    setDocErrors(errs);
    return Object.keys(errs).length === 0;
  };
  const goNext = async () => {
    setErrorMsg("");
    if (step === 3) {
      if (!validateDocuments()) return;
      setStep(4);
      return;
    }
    const fields = WIZARD_STEP_FIELDS[step];
    const valid = fields.length === 0 ? true : await trigger(fields);
    if (valid) setStep(s => Math.min(5, s + 1));
  };
  const goBack = () => {
    setErrorMsg("");
    setStep(s => Math.max(1, s - 1));
  };
  const onSubmit = handleSubmit(async data => {
    if (!validateDocuments()) {
      setStep(3);
      return;
    }
    setErrorMsg("");
    setSubmitting(true);

    // Real signup: multipart/form-data so the 6 KYC documents go straight
    // to the backend alongside the form fields. The vendor is created with
    // status = PENDING on the server; see API_CONTRACT.md ("Vendor auth +
    // verification lifecycle") for the exact multipart field names and the
    // expected 201 response shape.
    try {
      const formData = new FormData();
      formData.append("fullName", data.fullName);
      formData.append("mobileNumber", data.mobileNumber);
      formData.append("email", data.email);
      formData.append("password", data.password);
      formData.append("businessName", data.businessName);
      formData.append("businessType", data.businessType);
      const gstNumber = (data.gstNumber || "").toUpperCase().trim();
      formData.append("gstNumber", gstNumber);
      formData.append("fssaiNumber", data.fssaiNumber);
      formData.append("address", data.address);
      formData.append("city", data.city);
      formData.append("state", data.state);
      formData.append("pincode", data.pincode);
      formData.append("accountHolderName", data.accountHolderName);
      formData.append("bankName", data.bankName);
      formData.append("accountNumber", data.accountNumber);
      formData.append("ifscCode", data.ifscCode.toUpperCase());
      if (data.upiId) formData.append("upiId", data.upiId);

      // Document field names match DOCUMENT_SLOTS keys: aadhaar, pan, gst,
      // fssai, restaurantImage, menu.
      Object.entries(documents).forEach(([key, doc]) => {
        if (doc?.file) formData.append(key, doc.file, doc.fileName);
      });

      const res = await api.post("/auth/signup", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (res.data?.success) {
        setShowSuccess(true);
      } else {
        setErrorMsg(res.data?.message || "Something went wrong while submitting your application. Please try again.");
      }
    } catch (e) {
      setErrorMsg(e.response?.data?.message || "Something went wrong while submitting your application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  });
  const {
    title,
    subtitle
  } = STEP_TITLES[step - 1];
  return <div id="signup-wizard-container" className="min-h-screen bg-neutral-950 flex font-sans text-neutral-100">
      {/* Left split - brand banner */}
      <div className="hidden lg:flex lg:w-5/12 bg-emerald-900/40 border-r border-emerald-800/20 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-emerald-600/10 blur-3xl"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-teal-500/10 blur-3xl"></div>

        <div className="flex items-center space-x-3 z-10">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-950/50">
            <img src={logo} alt="FoodMitra logo" className="w-10 h-10 object-contain" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">FoodMitra</span>
        </div>

        <div className="my-auto z-10 space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Step {step} of 5</p>
            <h1 className="text-4xl font-extrabold text-white leading-tight">
              Start your <br />
              <span className="text-emerald-400">journey</span> <br />
              today.
            </h1>
            <p className="text-neutral-400 text-sm max-w-sm">
              Register in minutes and get access to thousands of hungry food lovers across the city.
            </p>
          </div>

          <div className="space-y-4 text-sm text-neutral-300">
            {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return <div key={idx} className="flex items-center space-x-3 bg-neutral-900/40 p-3 rounded-xl border border-neutral-800/30">
                  <Icon className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-medium">{feat.title}</span>
                </div>;
          })}
          </div>
        </div>

        <div className="text-xs text-neutral-500 z-10">© 2026 FoodMitra Vendor Platform</div>
      </div>

      {/* Right split - wizard */}
      <div className="w-full lg:w-7/12 flex flex-col justify-center px-6 sm:px-10 lg:px-16 py-10 relative overflow-y-auto">
        <div className="absolute top-8 right-8 lg:hidden">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <img src={logo} alt="FoodMitra logo" className="w-7 h-7 object-contain" />
            </div>
            <span className="font-bold text-white text-sm">FoodMitra</span>
          </div>
        </div>

        <div className="max-w-lg w-full mx-auto space-y-6">
          <Stepper currentStep={step} />

          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">Step {step} of 5</p>
            <h2 className="text-2xl font-bold tracking-tight text-white">{title}</h2>
            <p className="text-neutral-400 text-sm">{subtitle}</p>
          </div>

          {errorMsg && <div className="p-3 bg-red-900/30 border border-red-500/40 rounded-xl text-xs text-red-200 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>}

          <form onSubmit={onSubmit} noValidate className="space-y-6">
            {step === 1 && <StepPersonalDetails register={register} errors={errors} />}
            {step === 2 && <StepBusinessDetails register={register} errors={errors} />}
            {step === 3 && <StepDocuments documents={documents} onChange={handleDocumentChange} errors={docErrors} />}
            {step === 4 && <StepBankDetails register={register} errors={errors} />}
            {step === 5 && <StepReview values={values} documents={documents} onEditStep={setStep} register={register} errors={errors} />}

            <div className="flex items-center gap-3 pt-1">
              {step > 1 && <button type="button" onClick={goBack} className="flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl border border-neutral-800 text-neutral-300 hover:bg-neutral-900 font-semibold text-sm transition-colors">
                  <ArrowLeft className="w-4 h-4" />
                  Previous
                </button>}

              {step < 5 ? <button type="button" onClick={goNext} className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-emerald-950/40 transition-all text-sm">
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button> : <button type="submit" disabled={submitting} className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-emerald-950/40 transition-all text-sm">
                  {submitting ? "Registering..." : "Register Account"}
                  <span>🚀</span>
                </button>}
            </div>
          </form>

          <p className="text-center text-xs text-neutral-400">
            Already have an account?{" "}
            <button onClick={onNavigateToLogin} className="text-emerald-400 font-semibold hover:underline">
              Sign In
            </button>
          </p>
        </div>
      </div>

      {showSuccess && <RegistrationSuccessModal onClose={() => setShowSuccess(false)} onGoToLogin={onNavigateToLogin} />}
    </div>;
}