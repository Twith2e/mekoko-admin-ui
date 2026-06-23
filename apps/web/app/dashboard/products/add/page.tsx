"use client"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
  SelectValue,
} from "@workspace/ui/components/select"
import { Textarea } from "@workspace/ui/components/textarea"
import { LucideImagePlus, LucidePlusCircle } from "lucide-react"

export default function AddProductPage() {
  return (
    <form>
      <div className="mb-12 rounded-2xl border border-black bg-white p-6 shadow-md">
        <h2 className="text-color-text mb-8 font-black">Basic Details</h2>
        <div className="space-y-5">
          <div>
            <Label className="mb-2" htmlFor="name">
              PRODUCT NAME
            </Label>
            <Input
              id="name"
              className="h-10 border border-black bg-background"
              placeholder="e.g Chunky Knit Cardigan - Sage Green"
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <Label className="mb-2" htmlFor="base_price">
                BASE PRICE (NGN)
              </Label>
              <Input type="number" min={0} id="base_price" placeholder="0.00" />
            </div>
            <div className="flex-1">
              <Label className="mb-2" htmlFor="discount_percentage">
                DISCOUNT (%)
              </Label>
              <Input
                type="number"
                min={0}
                id="discount_percentage"
                placeholder="0"
              />
            </div>
          </div>
          <div>
            <Label className="mb-2 w-full" htmlFor="description">
              DESCRIPTION
            </Label>
            <Textarea
              id="description"
              className="h-30 w-full border border-black"
              placeholder="Describe the materials, stitch
              patterns, and care instructions..."
            ></Textarea>
          </div>
        </div>
      </div>
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2>Product Variants</h2>
          <Button>
            <LucidePlusCircle />
            <span>Add Variant</span>
          </Button>
        </div>
        <div>
          <div className="mb-4 flex w-full flex-col justify-between rounded-2xl border border-black bg-white p-6 shadow-md">
            <div className="flex items-start justify-between">
              <Label className="flex h-30 w-30 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-black">
                <LucideImagePlus className="h-5 w-5" />
                <input accept="image/*" type="file" hidden />
              </Label>
              <div className="flex flex-col gap-2">
                <Label>COLOR</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Color"></SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Colors</SelectLabel>
                      <SelectItem value="Black">Black</SelectItem>
                      <SelectItem value="White">White</SelectItem>
                      <SelectItem value="Nude">Nude</SelectItem>
                      <SelectItem value="Wine">Wine</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Size</Label>
                <Input />
              </div>
              <div className="flex flex-col gap-2">
                <Label>STOCK QUANTITY</Label>
                <Input type="number" min={0} placeholder="Stock Quantity" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" className="w-full"></Button>
      </div>
    </form>
  )
}
