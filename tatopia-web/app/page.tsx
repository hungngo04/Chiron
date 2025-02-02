import PDFViewer from "./ui/common/pdf-viewer/PDFViewer";
import ChatBox from "./ui/common/student-chatbox/ChatBox";
import UploadMaterial from "./ui/professor/upload-material/UploadMaterial";

export default function Home() {
  return (
    <div>
      <UploadMaterial />
      {/* <ExamBoard /> */}
      <PDFViewer fileUrl={"https://arxiv.org/pdf/1708.08021"} />
      {/* ChatBox example usage */}
      {
        <ChatBox
          messages={[
            {
              id: 1,
              role: "student",
              name: "Chang Min Bark",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam",
            },
            {
              id: 2,
              role: "ai",
              name: "TATopia Assistant",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat conser dolor amer conserlormer",
            },
            {
              id: 3,
              role: "student",
              name: "Chang Min Bark",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam",
            },
            {
              id: 4,
              role: "ai",
              name: "TATopia Assistant",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat conser dolor amer conserlormer",
            },
            {
              id: 5,
              role: "student",
              name: "Chang Min Bark",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam",
            },
            {
              id: 6,
              role: "ai",
              name: "TATopia Assistant",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat conser dolor amer conserlormer",
            },
            {
              id: 7,
              role: "student",
              name: "Chang Min Bark",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam",
            },
            {
              id: 8,
              role: "ai",
              name: "TATopia Assistant",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat conser dolor amer conserlormer",
            },
          ]}
        />
      }
    </div>
  );
}
