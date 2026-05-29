import ContactHeading from "@/components/ContactHeading";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import React from "react";
import { ScrollView, View } from "react-native";

const ContactUs = () => {
    return (
        <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
        >
            <View>
                <Header />
                <ContactHeading title="CONTACT" content="Get in Touch" />
                <ContactSection />
                <Footer />
            </View>
        </ScrollView>
    );
};

export default ContactUs;

