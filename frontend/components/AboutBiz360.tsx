// import {
//   Building2,
//   FileText,
//   Network,
//   ShieldCheck,
//   Store,
//   TrendingUp,
//   Wallet,
// } from "lucide-react-native";
// import { View } from "react-native";

// const items = [
//   {
//     title: "MARKETPLACE",
//     icon: Store,
//     position: "top-[-1%] left-1/2 -translate-x-1/2",
//   },
//   {
//     title: "STOREFRONT",
//     icon: Building2,
//     position: "top-[15%] right-[8%]",
//   },
//   {
//     title: "BHARAT CONNECT",
//     icon: Network,
//     position: "top-[60%] right-[0.5%] -translate-y-1/2",
//   },
//   {
//     title: "INVOICING",
//     icon: FileText,
//     position: "bottom-[4%] right-[22%]",
//   },
//   {
//     title: "SECURE PAYMENTS",
//     icon: Wallet,
//     position: "bottom-[4%] left-[22%]",
//   },
//   {
//     title: "FINANCING",
//     icon: TrendingUp,
//     position: "top-[60.5%] left-[1%] -translate-y-1/2",
//   },
//   {
//     title: "BIZTRUST",
//     icon: ShieldCheck,
//     position: "top-[15%] left-[8%]",
//   },
// ];

// export default function AboutBiz360() {
//   return (
//     <section className="relative w-full overflow-hidden">
//       <View className="max-w-6xl mx-auto px-6">
//         {/* Circle Layout */}
//         <View className="relative w-[500px] h-[500px] mx-auto">
//           {/* Outer Dashed Circle */}
//           <View className="absolute inset-0 rounded-full border border-dashed border-[#c8d6ea]" />

//           {/* Main Ring */}
//           <View className="absolute inset-[70px] rounded-full border-[12px] border-[#dbe7fb]" />

//           {/* Center Circle */}
//           <View className="absolute top-1/2 left-1/2 w-[100px] h-[100px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-2 border-[#0B4EA2] shadow-md flex flex-col items-center justify-center z-20">
//             <View className="flex gap-1 mb-3">
//               <span className="w-2 h-2 bg-[#C62828] rounded-sm"></span>
//               <span className="w-2 h-2 bg-[#C62828] rounded-full"></span>
//               <span className="w-2 h-2 bg-[#C62828] rotate-45"></span>
//             </View>

//             <h3 className="text-2xl font-bold text-[#0B4EA2]">Biz360</h3>
//           </View>

//           {/* Items */}
//           {items.map((item, index) => {
//             const Icon = item.icon;

//             return (
//               <View key={index}>
//                 {/* Connector Line */}
//                 <View
//                   style={{
//                     width: 170,
//                     transform: [
//                       { translateY: -0.5 },
//                       { rotate: `${index * 51.4 - 90}deg` },
//                     ],
//                   }}
//                   className={`absolute top-1/2 left-1/2 origin-left h-[1px] bg-[#8da2c0] z-0`}
//                 >
//                   {/* Red Dot */}
//                   <span className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#c62828] rounded-full"></span>
//                 </View>

//                 {/* Node */}
//                 <View
//                   className={`absolute ${item.position} w-[80px] h-[80px] bg-white rounded-full shadow-lg flex flex-col items-center justify-center z-10`}
//                 >
//                   <Icon className="w-6 h-6 text-[#0B4EA2]" strokeWidth={2} />

//                   <p className="text-[8px] font-bold text-[#1d2d44] tracking-wider text-center mt-3 leading-4 px-2">
//                     {item.title}
//                   </p>
//                 </View>
//               </View>
//             );
//           })}
//         </View>
//       </View>
//     </section>
//   );
// }
