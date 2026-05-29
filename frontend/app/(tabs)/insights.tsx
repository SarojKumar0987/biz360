import BizhubIndustries from "@/components/BizhubIndustries";
import ContactHeading from "@/components/ContactHeading";
import CustomCard from "@/components/CustomCard";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import React from "react";
import { ScrollView, View } from "react-native";

const Insights = () => {
    return (
        <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
        >
            <View>
                <Header />
                <ContactHeading title="SUCCESS STORIES" content="Empowering Businesses Across Sectors with Smart B2B Solutions" />
                <BizhubIndustries />
                <CustomCard
                    title="Gramco – Revolutionizing Agri Supply Chain Efficiency with Digital Procurement"
                    sector="Agriculture"
                    sectorColor="#22C55E"
                    location="Madhya Pradesh"
                    locationColor="#EF4444"
                    paragraphs={[
                        "Gramco, a well-established post-harvest solutions provider, aimed to digitize its procurement and vendor communication process across tier-2 and tier-3 cities. Facing issues like delayed deliveries and unverified suppliers, Gramco turned to Biz360 to modernize its supply chain.",
                        "By leveraging Biz360’s verified vendor ecosystem, real-time inventory tools, and bulk negotiation capabilities, Gramco achieved a 30% reduction in procurement costs and a 40% improvement in order turnaround time. Their team used the centralized procurement dashboard to manage multi-location orders and track stock levels.",
                        "With Biz360’s automated billing and digital records, Gramco eliminated manual paperwork and increased financial transparency. The platform’s credit-based purchasing options enabled smaller vendors to collaborate more confidently, improving Gramco’s rural outreach.",
                        "As a result, Gramco expanded to three new regions within six months, increasing its revenue by 48%. Biz360 became a strategic partner, transforming Gramco into a tech-enabled agricultural logistics leader."
                    ]}
                />

                <CustomCard
                    title="Sakara – Growing a National Market for Sustainable Farming Tools"
                    sector="Agriculture Tech"
                    sectorColor="#22C55E"
                    location="Rajasthan"
                    locationColor="#EF4444"
                    paragraphs={[
                        "Sakara, a green-tech startup producing eco-friendly farm equipment, needed an affordable and scalable way to access the national market. Limited brand awareness and offline sales bottlenecks were major challenges. They joined Biz360 to reach a digitally active buyer base of dealers and distributors.",
                        "Through Biz360’s product listing system, Sakara created dynamic catalogs showcasing their irrigation tools, composters, and energy-efficient machinery. Within three months, they saw a 200% increase in B2B inquiries. Buyers used the platform’s chat-based negotiation and order system to place bulk orders with ease.",
                        "Sakara especially benefited from Biz360’s credit support system, which allowed retailers with seasonal revenue cycles to purchase equipment without financial strain. This led to repeat orders and a 60% rise in order value.",
                        "In one quarter, Sakara expanded to 12 new states and onboarded 100+ verified dealers. With automated dispatch tracking and delivery management, their fulfillment success rate rose to 98%.",
                        "Biz360 gave Sakara the digital infrastructure to transform from a local startup to a pan-India supplier of sustainable agri-tech."
                    ]}
                />
                <CustomCard
                    title="Shiv Shakti AgroTech – Expanding Organic Reach with National Distribution"
                    sector="Organic Agriculture "
                    sectorColor="#22C55E"
                    location="Uttar Pradesh"
                    locationColor="#EF4444"
                    paragraphs={[
                        "Shiv Shakti AgroTech, a leading producer of organic crop boosters, struggled to move beyond local dealers. Traditional methods like printed catalogs and tele-sales were inefficient and expensive.",
                        "After onboarding with Biz360, the company accessed a nationwide agro-dealer network via the smart buyer search engine. They listed 25+ organic SKUs, each optimized with detailed product descriptions, images, and certification data.",
                        "By using Biz360’s digital invoicing, real-time stock updates, and SMS-based order notifications, Shiv Shakti achieved 70% faster response times. Their customer base grew rapidly, with over 450 new leads from different parts of India in under six months.",
                        "Biz360’s business credit options encouraged larger bulk orders, especially in rural areas. The company expanded into 20 new cities, achieving a 55% revenue increase. They also cut customer acquisition costs by half.",
                        "Biz360 helped Shiv Shakti move from being a regional brand to a trusted nationwide organic agri solutions provider."
                    ]}
                />
                <CustomCard
                    title="SteelCore Industries – Smarter Metal Sourcing for High-Volume Manufacturing"
                    sector="Industrial Metal"
                    sectorColor="#22C55E"
                    location="Maharashtra"
                    locationColor="#EF4444"
                    paragraphs={[
                        "SteelCore Industries, a precision manufacturer of metal components, relied on fragmented supplier networks and outdated tendering methods. Quality inconsistencies and delayed raw material deliveries put production timelines at risk.",
                        "By adopting Biz360, SteelCore automated its entire sourcing process. Using RFQ automation, performance-based vendor analytics, and digital quote comparison tools, the procurement team slashed vendor selection time by 60%. Biz360’s verified supplier pool ensured certified and on-time deliveries.",
                        "The firm integrated Biz360 with their internal ERP, creating a smooth pipeline from quotation to goods receipt. With the help of Biz360’s secure escrow system, payment disputes were eliminated.",
                        "Within four months, SteelCore improved material consistency, reduced lead times from 14 days to 6, and expanded capacity to serve larger industrial clients.",
                        "Today, SteelCore is a data-driven, scalable metal manufacturing leader, thanks to Biz360’s next-gen procurement tech."
                    ]}

                />
                <CustomCard
                    title="Fabloom Textiles – Global Fabric Sales through Digital Transformation"
                    sector="Textiles & Fabrics"
                    sectorColor="#22C55E"
                    location="Tamil Nadu"
                    locationColor="#EF4444"
                    paragraphs={[
                        "Fabloom Textiles, a boutique fabric producer, wanted to expand beyond the domestic market into fashion hubs and international wholesale networks. Trade expos and agent networks weren't generating enough leads or ROI.",
                        "Through Biz360, Fabloom launched a virtual textile showroom, complete with HD fabric swatches, bulk pricing tiers, and MOQs (Minimum Order Quantities). Exporters and boutique fashion brands found Fabloom easily using Biz360’s intelligent filters and location-based matching.",
                        "With integrated shipment tracking, GST invoicing, and multi-language buyer communication, Fabloom secured long-term deals with 50+ global buyers in three months.",
                        "The platform’s credit-based fabric trade helped smaller apparel manufacturers place large orders without upfront capital. Today, Fabloom handles 70% of its bulk orders via Biz360 and reports a 3x increase in monthly revenue.",
                        "Biz360 helped Fabloom transform from a niche player into a globally recognized fabric supplier."
                    ]}
                />
                <CustomCard
                    title="InfraTech Engineers – Streamlining Civil Equipment Procurement"
                    sector="Construction & Infrastructure"
                    sectorColor="#1E3A8A"
                    location="Delhi NCR"
                    locationColor="#DC2626"
                    paragraphs={[
                        "InfraTech Engineers needed a reliable way to source civil construction machinery and materials from multiple states. Manual procurement methods led to inflated costs, lack of accountability, and logistical headaches.",
                        "With Biz360, InfraTech found verified suppliers for cement, steel bars, and construction tools. By using bulk order negotiation, they secured large volumes at 12% lower costs.",
                        "The platform’s GPS-integrated delivery tracking and invoice-to-payment automation eliminated manual follow-ups. Project managers used the Biz360 order dashboard to plan deliveries across multiple sites.",
                        "InfraTech reduced project delays by 35% and now handles ₹8 crore in annual procurement through Biz360. The company has scaled its operations across five states with consistent material quality and financial control.",
                        "Biz360 is now InfraTech’s strategic backbone for rapid, efficient, and transparent construction procurement."
                    ]}
                />

                <CustomCard
                    title="ThreadLine Apparel – Scaling Production with Smart Fabric Sourcing"
                    sector="Apparel Manufacturing"
                    sectorColor="#1E3A8A"
                    location="Gujarat"
                    locationColor="#DC2626"
                    paragraphs={[
                        "ThreadLine Apparel, an up-and-coming garment manufacturer, struggled with fabric availability and price fluctuations. Delays in sourcing often disrupted their production schedule and client commitments.",
                        "By shifting to Biz360, they tapped into a reliable textile supplier network with fixed pricing, verified quality certifications, and direct ordering.",
                        "Using the auto-reorder tool, ThreadLine automated fabric restocking based on production planning, reducing shortages and deadstock. They also used Biz360’s financing features to maintain production without credit crunches.",
                        "In under 90 days, they cut downtime by 50% and increased output by 40%. Biz360 empowered ThreadLine to become a precision-driven garment exporter with global clients."
                    ]}
                />
                <Footer />
            </View>
        </ScrollView>
    );
};

export default Insights;