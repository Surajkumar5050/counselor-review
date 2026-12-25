// Shown while the students load: the header, and the page's shapes under it.
import { Announce } from "@/components/Announce";
import { ReviewHeader } from "@/components/ReviewHeader";
import { Shape, ShapeBox, Shapes } from "@/components/Shapes";

export default function Loading() {
  return (
    <>
      <Announce text="Loading your students" />
      <ReviewHeader />
      <Shapes>
        <div className="flex h-11 items-center justify-between lg:h-10">
          <Shape className="h-4 w-36 bg-white" />
          <Shape className="h-full w-[170px] bg-white lg:w-[230px]" />
        </div>
        <div className="h-16 rounded-[18px] bg-white" />
        <ShapeBox lines={3}>
          <StudentShape />
        </ShapeBox>
        <ShapeBox lines={4}>
          <StudentShape />
        </ShapeBox>
      </Shapes>
    </>
  );
}

function StudentShape() {
  return (
    <div className="grid gap-3 py-3 lg:grid-cols-[200px_1fr_auto] lg:items-center lg:gap-6 lg:py-4">
      <Shape className="h-5 w-32" />
      <Shape className="h-4 w-3/5" />
      <div className="flex gap-2.5">
        <Shape className="h-[46px] grow lg:w-[166px]" />
        <Shape className="h-[46px] w-[126px]" />
      </div>
    </div>
  );
}
