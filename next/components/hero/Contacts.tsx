"use client";

import { FC, useRef } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "@/hooks/useTranslation";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import {
  fadeIn,
  staggerContainer,
  textVariant,
  zoomIn,
} from "@/components/UI/Framer";

const ContactPage: FC = () => {
  const { t } = useTranslation("home");
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <section
      id="contact"
      className="w-full max-w-screen-xl mx-auto px-6 py-20 text-zinc-200"
    >
      <motion.div
        variants={staggerContainer(0.1, 0.3)}
        initial="hidden"
        animate="show"
        className="text-center"
      >
        <motion.h2
          variants={textVariant(1)}
          className="h2 font-bold text-zinc-100 mb-6"
        >
          {t("contact.title")}
        </motion.h2>
        <motion.p
          variants={fadeIn("up", "spring", 0.3, 1)}
          className="text-lg text-zinc-400 mb-16 max-w-2xl mx-auto"
        >
          {t("contact.subtitle")}
        </motion.p>

        {/* Contact Info */}
        <motion.div
          variants={fadeIn("right", "spring", 0.5, 1)}
          className="flex gap-6 items-center justify-center text-start flex-wrap relative"
        >
          {[
            {
              icon: Mail,
              label: t("contact.emailLabel"),
              value: "support@learntech.africa",
            },
            {
              icon: Phone,
              label: t("contact.phoneLabel"),
              value: "+250 788 123 456",
            },
            {
              icon: MapPin,
              label: t("contact.addressLabel"),
              value: t("contact.addressValue"),
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-5 bg-white/5 p-6 rounded-2xl backdrop-blur-md border border-white/10 hover:bg-white/10 transition-all border-l-4 border-l-sky-600 flex-1 min-w-72 min-h-full"
            >
              <item.icon className="w-6 h-6 text-sky-400 flex-shrink-0" />
              <div>
                <p className="font-semibold text-zinc-100">{item.label}</p>
                <p className="text-zinc-400">{item.value}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Contact Form */}
        <motion.form
          ref={formRef}
          variants={fadeIn("left", "spring", 0.5, 1)}
          className="bg-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/30 shadow-xl space-y-6 max-w-2xl text-start mx-auto my-10"
        >
          <div>
            <label htmlFor="name" className="block text-sm font-medium">
              {t("contact.form.name")}
            </label>
            <input
              type="text"
              id="name"
              placeholder={t("contact.form.namePlaceholder")}
              className="mt-2 w-full px-4 py-3 rounded-lg bg-zinc-900/50 border border-white/10 focus:ring-2 focus:ring-sky-500 outline-none"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              {t("contact.form.email")}
            </label>
            <input
              type="email"
              id="email"
              placeholder={t("contact.form.emailPlaceholder")}
              className="mt-2 w-full px-4 py-3 rounded-lg bg-zinc-900/50 border border-white/10 focus:ring-2 focus:ring-sky-500 outline-none"
            />
          </div>

          <div>
            <label htmlFor="message" className="block text-sm font-medium">
              {t("contact.form.message")}
            </label>
            <textarea
              id="message"
              rows={5}
              placeholder={t("contact.form.messagePlaceholder")}
              className="mt-2 w-full px-4 py-3 rounded-lg bg-zinc-900/50 border border-white/10 focus:ring-2 focus:ring-sky-500 outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-medium py-3 rounded-xl shadow-lg transition-all"
          >
            <Send className="w-5 h-5" />
            {t("contact.form.send")}
          </button>
        </motion.form>
      </motion.div>
    </section>
  );
};

export default ContactPage;
